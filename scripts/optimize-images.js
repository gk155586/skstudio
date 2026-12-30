const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const TARGET_DIRS = [
  path.join(process.cwd(), 'public', 'images'),
  path.join(process.cwd(), 'public', 'img'),
  path.join(process.cwd(), 'uploads'),
];

const MIN_SIZE_TO_OPTIMIZE_BYTES = 260 * 1024; // 260 KB

function getAllImageFiles(dirPath, arrayOfFiles = []) {
  if (!fs.existsSync(dirPath)) return arrayOfFiles;
  const files = fs.readdirSync(dirPath);

  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    try {
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        getAllImageFiles(fullPath, arrayOfFiles);
      } else if (/\.(jpg|jpeg|png|webp)$/i.test(file)) {
        arrayOfFiles.push({ path: fullPath, size: stat.size });
      }
    } catch {
      // Ignore inaccessible files
    }
  }

  return arrayOfFiles;
}

async function optimizeImage(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  try {
    const inputBuffer = fs.readFileSync(filePath);
    const oldSize = inputBuffer.length;
    const isMismatchJpg =
      (ext === '.jpg' || ext === '.jpeg') &&
      !(inputBuffer[0] === 0xff && inputBuffer[1] === 0xd8);

    if (!isMismatchJpg && oldSize < MIN_SIZE_TO_OPTIMIZE_BYTES) {
      return { success: false, savedBytes: 0, oldSize, newSize: oldSize };
    }

    const image = sharp(inputBuffer);
    const metadata = await image.metadata();
    const maxDim = filePath.toLowerCase().includes('hero') ? 1920 : 1600;

    let pipeline = image.rotate();
    if ((metadata.width && metadata.width > maxDim) || (metadata.height && metadata.height > maxDim)) {
      pipeline = pipeline.resize(maxDim, maxDim, {
        fit: 'inside',
        withoutEnlargement: true,
      });
    }

    let outBuffer;
    if (ext === '.png') {
      outBuffer = await pipeline
        .png({ quality: 82, compressionLevel: 9, palette: true })
        .toBuffer();
    } else if (ext === '.webp') {
      outBuffer = await pipeline
        .webp({ quality: 82, effort: 5 })
        .toBuffer();
    } else {
      outBuffer = await pipeline
        .jpeg({ quality: 82, progressive: true, mozjpeg: true })
        .toBuffer();
    }

    const newSize = outBuffer.length;
    if (isMismatchJpg || newSize < oldSize) {
      fs.writeFileSync(filePath, outBuffer);
      return {
        success: true,
        fixedMismatch: isMismatchJpg,
        savedBytes: Math.max(0, oldSize - newSize),
        oldSize,
        newSize,
      };
    }

    return { success: false, savedBytes: 0, oldSize, newSize: oldSize };
  } catch (err) {
    console.error(`Error optimizing ${path.basename(filePath)}:`, err.message);
    return { success: false, error: err.message };
  }
}

async function main() {
  console.log('Gathering image files across public/images, public/img, and uploads...');
  let allFiles = [];
  for (const dir of TARGET_DIRS) {
    allFiles = getAllImageFiles(dir, allFiles);
  }

  let totalSavedBytes = 0;
  let processedCount = 0;
  let fixedMismatchCount = 0;

  for (let i = 0; i < allFiles.length; i++) {
    const result = await optimizeImage(allFiles[i].path);
    if (result.success) {
      totalSavedBytes += result.savedBytes;
      processedCount++;
      if (result.fixedMismatch) fixedMismatchCount++;
    }
  }

  const totalSavedMb = (totalSavedBytes / (1024 * 1024)).toFixed(2);
  console.log(
    `Optimization complete! Processed ${processedCount} images (${fixedMismatchCount} format mismatches repaired). Bandwidth saved: ${totalSavedMb} MB`
  );
}

main().catch(console.error);

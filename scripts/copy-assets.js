#!/usr/bin/env node

const fs = require('fs').promises;
const path = require('path');

/**
 * Copy static assets from src to dist during build process
 * This script handles HTML, CSS, images, and other non-TypeScript assets
 */
async function copyAssets() {
  console.log('📦 Copying static assets...');
  
  const assetsConfig = [
    // Frontend web assets
    {
      from: path.join('src', 'frontend', 'web', 'public', 'index.html'),
      to: path.join('dist', 'src', 'frontend', 'web', 'index.html')
    },
    // Add more assets here as needed:
    // {
    //   from: path.join('src', 'frontend', 'web', 'public', 'assets'),
    //   to: path.join('dist', 'src', 'frontend', 'web', 'assets'),
    //   isDirectory: true
    // }
  ];

  let copiedCount = 0;
  let errors = [];

  for (const asset of assetsConfig) {
    try {
      // Ensure destination directory exists
      const destDir = path.dirname(asset.to);
      await fs.mkdir(destDir, { recursive: true });

      if (asset.isDirectory) {
        // Copy entire directory recursively
        await copyDirectory(asset.from, asset.to);
        console.log(`✅ Copied directory: ${asset.from} → ${asset.to}`);
      } else {
        // Copy single file
        await fs.copyFile(asset.from, asset.to);
        console.log(`✅ Copied file: ${path.basename(asset.from)}`);
      }
      copiedCount++;
    } catch (error) {
      const errorMsg = `❌ Failed to copy ${asset.from}: ${error.message}`;
      console.error(errorMsg);
      errors.push(errorMsg);
    }
  }

  console.log(`\n📊 Asset copying completed: ${copiedCount} assets copied`);
  if (errors.length > 0) {
    console.error(`⚠️  ${errors.length} errors occurred:`);
    errors.forEach(error => console.error(`  ${error}`));
    process.exit(1);
  }
}

/**
 * Recursively copy a directory
 */
async function copyDirectory(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      await copyDirectory(srcPath, destPath);
    } else {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

// Run the script if called directly
if (require.main === module) {
  copyAssets().catch(error => {
    console.error('💥 Asset copying failed:', error.message);
    process.exit(1);
  });
}

module.exports = { copyAssets };
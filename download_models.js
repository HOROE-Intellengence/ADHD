import fs from 'fs';
import https from 'https';
import path from 'path';

const DOWNLOAD_DIR = path.join(process.cwd(), 'public', 'models');

if (!fs.existsSync(DOWNLOAD_DIR)) {
  fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });
}

const files = [
  'tiny_face_detector_model-weights_manifest.json',
  'tiny_face_detector_model.bin'
];

const baseUrl = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';

files.forEach(file => {
  const fileUrl = baseUrl + file;
  const destPath = path.join(DOWNLOAD_DIR, file);
  console.log(`Downloading ${file} to ${destPath}...`);
  https.get(fileUrl, (response) => {
    if (response.statusCode === 200) {
      const fileStream = fs.createWriteStream(destPath);
      response.pipe(fileStream);
      fileStream.on('finish', () => {
         fileStream.close();
         console.log(`Finished ${file}`);
      });
    } else {
      console.error(`Failed to downlaod ${file}: ${response.statusCode}`);
    }
  }).on('error', (err) => {
    console.error(`Error downloading ${file}: ${err.message}`);
  });
});

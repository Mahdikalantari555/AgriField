import { readFile } from "node:fs/promises";
import { writeFile } from "node:fs/promises";

const manifestPath = "android/app/src/main/AndroidManifest.xml";
let manifest;

try {
  manifest = await readFile(manifestPath, "utf8");
} catch (error) {
  throw new Error("Android manifest not found at " + manifestPath + '. Run "npx cap add android" first.', { cause: error });
}

if (!/<manifest\b/.test(manifest) || !/<application\b/.test(manifest)) {
  throw new Error("Generated Android manifest has an unexpected structure; refusing to modify it.");
}

// Network access is used only for optional online basemaps. Observation
// capture, local storage, and XLSX export remain available without a network.
const requiredPermissions = [
  "android.permission.INTERNET",
  "android.permission.ACCESS_COARSE_LOCATION",
  "android.permission.ACCESS_FINE_LOCATION"
];

for (const permission of requiredPermissions) {
  if (!manifest.includes('android:name="' + permission + '"')) {
    manifest = manifest.replace(
      /(<application\b)/,
      '    <uses-permission android:name="' + permission + '" />\n    $1'
    );
  }
}

await writeFile(manifestPath, manifest);
console.log("Android manifest configured: optional network basemaps and coarse/fine location permissions enabled.");

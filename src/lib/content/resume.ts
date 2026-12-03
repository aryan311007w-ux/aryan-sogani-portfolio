import fs from "node:fs";
import path from "node:path";

export interface ResumeValidationResult {
  valid: boolean;
  publicUrl: string;
  absolutePath: string;
  sizeBytes?: number;
  error?: string;
}

export function validateResumePdfAsset(
  pdfPublicPath: string,
  publicRootDir: string = path.resolve(process.cwd(), "public")
): ResumeValidationResult {
  if (!pdfPublicPath.startsWith("/") || !pdfPublicPath.endsWith(".pdf")) {
    return {
      valid: false,
      publicUrl: pdfPublicPath,
      absolutePath: "",
      error: `Invalid résumé public path "${pdfPublicPath}". Must start with "/" and end with ".pdf".`,
    };
  }

  const relativeInsidePublic = pdfPublicPath.replace(/^\/+/, "");
  const resolvedRoot = path.resolve(publicRootDir);
  const absolutePath = path.resolve(resolvedRoot, relativeInsidePublic);

  if (
    absolutePath !== resolvedRoot &&
    !absolutePath.startsWith(`${resolvedRoot}${path.sep}`)
  ) {
    return {
      valid: false,
      publicUrl: pdfPublicPath,
      absolutePath,
      error: "Résumé path resolves outside the public directory.",
    };
  }

  if (!fs.existsSync(absolutePath)) {
    return {
      valid: false,
      publicUrl: pdfPublicPath,
      absolutePath,
      error: `Missing résumé PDF at ${absolutePath}.`,
    };
  }

  const stat = fs.statSync(absolutePath);
  if (!stat.isFile() || stat.size === 0) {
    return {
      valid: false,
      publicUrl: pdfPublicPath,
      absolutePath,
      sizeBytes: stat.size,
      error: `Résumé PDF at ${absolutePath} is empty or not a regular file.`,
    };
  }

  const bytes = fs.readFileSync(absolutePath);
  const header = bytes.subarray(0, 5).toString("ascii");
  const tailWindow = bytes
    .subarray(Math.max(0, bytes.length - 128))
    .toString("ascii");

  if (header !== "%PDF-") {
    return {
      valid: false,
      publicUrl: pdfPublicPath,
      absolutePath,
      sizeBytes: stat.size,
      error: `File at ${absolutePath} is not a valid PDF (missing %PDF- header).`,
    };
  }

  if (!tailWindow.includes("%%EOF")) {
    return {
      valid: false,
      publicUrl: pdfPublicPath,
      absolutePath,
      sizeBytes: stat.size,
      error: `File at ${absolutePath} appears truncated (missing %%EOF marker).`,
    };
  }

  return {
    valid: true,
    publicUrl: pdfPublicPath,
    absolutePath,
    sizeBytes: stat.size,
  };
}

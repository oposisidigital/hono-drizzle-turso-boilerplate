export interface UploadResult {
  url: string;
  pathname: string;
}

export interface StorageProvider {
  upload(file: File): Promise<UploadResult>;
  delete(pathname: string): Promise<void>;
}

class VercelBlobProvider implements StorageProvider {
  async upload(file: File): Promise<UploadResult> {
    const { put } = await import("@vercel/blob");
    const blob = await put(file.name, file, { access: "public" });
    return { url: blob.url, pathname: blob.pathname };
  }

  async delete(pathname: string): Promise<void> {
    const { del } = await import("@vercel/blob");
    await del(pathname);
  }
}

class LocalFsProvider implements StorageProvider {
  private async getUploadsDir(): Promise<string> {
    const { join } = await import("node:path");
    return join(process.cwd(), "uploads");
  }

  async upload(file: File): Promise<UploadResult> {
    const { mkdir, writeFile } = await import("node:fs/promises");
    const { join, extname } = await import("node:path");

    const ext = extname(file.name);
    const uniqueName = `${crypto.randomUUID()}${ext}`;
    const dir = await this.getUploadsDir();

    await mkdir(dir, { recursive: true });
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(join(dir, uniqueName), buffer);

    return { url: `/uploads/${uniqueName}`, pathname: uniqueName };
  }

  async delete(pathname: string): Promise<void> {
    const { unlink } = await import("node:fs/promises");
    const { join } = await import("node:path");
    const dir = await this.getUploadsDir();
    await unlink(join(dir, pathname));
  }
}

let _provider: StorageProvider | undefined;

function createProvider(): StorageProvider {
  const type = process.env.STORAGE_TYPE ?? "local";
  if (type === "vercel") {
    return new VercelBlobProvider();
  }
  return new LocalFsProvider();
}

export function getStorage(): StorageProvider {
  if (!_provider) {
    _provider = createProvider();
  }
  return _provider;
}

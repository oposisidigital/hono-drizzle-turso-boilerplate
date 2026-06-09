declare module "@vercel/blob" {
  interface PutBlobResult {
    url: string;
    pathname: string;
    contentType: string;
    contentDisposition: string;
  }

  interface PutOptions {
    access?: "public" | "private";
    token?: string;
  }

  interface BlobCommandOptions {
    token?: string;
  }

  export function put(
    pathname: string,
    body: string | Blob | File | ArrayBuffer,
    options?: PutOptions,
  ): Promise<PutBlobResult>;

  export function del(
    url: string | string[],
    options?: BlobCommandOptions,
  ): Promise<void>;
}

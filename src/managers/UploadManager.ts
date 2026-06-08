import { Client } from '../client/Client';
import { Endpoints, API_BASE_URL } from '../util/Constants';
import * as fs from 'fs';

export interface UploadResponse {
  key: string;
  url: string;
  thumbUrl: string | null;
  width: number;
  height: number;
  bytes: number;
}

export class UploadManager {
  public readonly client: Client;

  constructor(client: Client) {
    this.client = client;
  }

  /**
   * Upload an image from a remote URL.
   * @param url The URL of the image.
   */
  public async uploadFromUrl(url: string): Promise<UploadResponse> {
    return this.client.rest.post<UploadResponse>(Endpoints.UPLOADS, { body: { url } });
  }

  /**
   * Upload an image from base64 encoded bytes.
   * @param dataBase64 Base64 encoded image data.
   * @param contentType MIME type of the image (e.g. 'image/png').
   */
  public async uploadFromBase64(dataBase64: string, contentType: string): Promise<UploadResponse> {
    return this.client.rest.post<UploadResponse>(Endpoints.UPLOADS, { body: { dataBase64, contentType } });
  }

  /**
   * Upload an image from a local file using multipart/form-data.
   * @param filePath Path to the local file.
   */
  public async uploadFromFile(filePath: string): Promise<UploadResponse> {
    const fileBuffer = await fs.promises.readFile(filePath);
    const blob = new Blob([fileBuffer]);
    const formData = new FormData();
    formData.append('file', blob, filePath.split(/[\\/]/).pop());

    const token = this.client.rest.getToken();
    if (!token) throw new Error('Token is not set');

    // Custom request to avoid JSON serialization in RESTManager
    const response = await fetch(`${API_BASE_URL}${Endpoints.UPLOADS}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    let data: any;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      const { APIError } = await import('../rest/APIError');
      throw new APIError(data?.error || response.statusText, data?.code || 'UNKNOWN_ERROR', response.status);
    }

    return data as UploadResponse;
  }
}

/**
 * Storage Provider Interface
 *
 * Abstraction over different storage backends.
 * Implementations can be swapped without changing business logic.
 */
export interface StorageProvider {
  /**
   * Save a file buffer to the given path
   * @returns The path where the file was saved
   */
  save(file: Buffer, filePath: string): Promise<string>;

  /**
   * Read a file from storage
   * @returns The file contents as a Buffer
   */
  get(filePath: string): Promise<Buffer>;

  /**
   * Delete a file from storage
   */
  delete(filePath: string): Promise<void>;

  /**
   * Check if a file exists in storage
   */
  exists(filePath: string): Promise<boolean>;

  /**
   * Get a publicly accessible URL for the file.
   * Used for serving media previews in the web UI.
   */
  getPublicUrl(filePath: string): string;

  /**
   * Get the absolute filesystem path for a stored file.
   * Used when external tools need direct file access (e.g., Python scripts).
   */
  getAbsolutePath(filePath: string): string;
}

export const STORAGE_PROVIDER = 'STORAGE_PROVIDER';

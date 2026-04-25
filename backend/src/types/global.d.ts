// Global type definitions to resolve TypeScript compilation issues

declare module 'pdf-parse' {
  interface PDFData {
    text: string;
    numpages: number;
    info: any;
    metadata: any;
    version: string;
  }
  
  function pdf(buffer: Buffer): Promise<PDFData>;
  export = pdf;
}

declare module 'mammoth' {
  interface ConversionResult {
    value: string;
    messages: any[];
  }
  
  interface Options {
    buffer: Buffer;
  }
  
  function extractRawText(options: Options): Promise<ConversionResult>;
  
  export = {
    extractRawText
  };
}

// These packages are not used in the codebase, but TypeScript may still look for them
// We'll handle this through TypeScript configuration instead

// Declare other potentially missing modules
declare module 'body-parser';
declare module 'connect';
declare module 'express';
declare module 'express-serve-static-core';
declare module 'http-errors';
declare module 'mime';
declare module 'multer';
declare module 'qs';
declare module 'range-parser';
declare module 'send';
declare module 'serve-static';

// Declare Node.js types that might be missing
declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV: string;
    PORT: string;
    MONGODB_URI: string;
    OPENAI_API_KEY: string;
    OPENAI_MODEL: string;
    ALLOWED_ORIGINS: string;
  }
} 
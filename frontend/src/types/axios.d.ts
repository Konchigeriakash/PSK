import 'axios';

declare module 'axios' {
  interface AxiosRequestConfig {
    pskGeneration?: number;
    pskRetried?: boolean;
  }
}

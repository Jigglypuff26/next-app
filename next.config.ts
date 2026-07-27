import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Standalone-сборка для Docker: минимальный runtime без повторной установки node_modules
  output: 'standalone',

  // Оптимизация изображений
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Компрессия
  compress: true,

  // Security-заголовки не дублируются здесь: единственный источник — nginx/next.conf,
  // т.к. он стоит на границе перед приложением (см. add_header в server-блоке).

  // React strict mode
  reactStrictMode: true,

  // Логирование
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
};

export default nextConfig;

// Testes do React Native (Jest + React Native Testing Library); os da web rodam no Vitest.
module.exports = {
  // o 1º teste de cada arquivo transforma o React Native inteiro; na máquina do GitHub, com o monorepo todo junto, 15 s não bastaram
  testTimeout: 60000,
  preset: "@react-native/jest-preset",
  testMatch: ["<rootDir>/test-native/**/*.test.{ts,tsx}"],
  // o @countify-oficial/hooks do celular carrega o expo-clipboard; aqui ele não é usado
  moduleNameMapper: { "^expo-clipboard$": "<rootDir>/test-native/expo-clipboard.mock.cjs" },
  // com o pnpm os pacotes ficam em node_modules/.pnpm/<nome>/node_modules/<nome>: o React Native vem em ESM e precisa do Babel
  transformIgnorePatterns: ["node_modules/(?!(?:\\.pnpm/[^/]+/node_modules/)?(?:react-native|@react-native|react-native-svg)/)"],
};

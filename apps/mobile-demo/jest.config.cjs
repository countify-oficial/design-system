// Testes da galeria (jest-expo cuida dos módulos do Expo, como as fontes).
module.exports = {
  // o 1º teste de cada arquivo transforma o React Native inteiro; na máquina do GitHub, com o monorepo todo junto, 15 s não bastaram
  testTimeout: 60000,
  preset: "jest-expo",
  testMatch: ["<rootDir>/test/**/*.test.{ts,tsx}"],
  // sem o módulo nativo da área de transferência no Jest
  moduleNameMapper: { "^expo-clipboard$": "<rootDir>/test/expo-clipboard.mock.cjs" },
  transformIgnorePatterns: [
    "node_modules/(?!(?:\\.pnpm/[^/]+/node_modules/)?(?:react-native|@react-native|react-native-svg|react-native-safe-area-context|expo|expo-.*|@expo|@expo-google-fonts)/)",
  ],
};

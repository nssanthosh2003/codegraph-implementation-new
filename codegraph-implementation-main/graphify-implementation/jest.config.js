module.exports = {
    testPathIgnorePatterns: [
      '<rootDir>/test/app/api/',
      '<rootDir>/src/app/api/',
      '<rootDir>/test/modules/prime-booking/components/services/',
    ],
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', {
      tsconfig: {
        jsx: 'react-jsx',
      },
    }],
    '^.+\\.js$': ['ts-jest', {
      isolatedModules: true,
      tsconfig: {
        allowJs: true,
        jsx: 'react-jsx',
      },
    }],
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  testMatch: [
    '**/__tests__/**/*.(ts|tsx|js)',
    '**/*.(test|spec).(ts|tsx|js)',
   
  ],
  collectCoverageFrom: [
     'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.css',
    '!src/**/*.css.ts',
    '!src/app/api/**',
    '!src/modules/prime-booking/components/services/**',
    '!src/modules/admin-console/**'
  ],
  maxWorkers: 2,
  workerIdleMemoryLimit: '512MB',
  transformIgnorePatterns: [
    'node_modules/(?!(@nevioservicecenter|@testing-library)/)',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.(css|less|scss|sass)$': '<rootDir>/test/__mocks__/vanilla-extract-css-ts.js',
    '\\.css\\.ts$': '<rootDir>/test/__mocks__/vanilla-extract-css-ts.js',
    '\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$': 'jest-transform-stub',
    '^.*/guest-details/utils/passengerConfig\\.js$': '<rootDir>/test/__mocks__/passengerConfig.js',
    '.*/contact-info-form\\.utils$': '<rootDir>/test/__mocks__/contact-info-form.utils.js',
    '.*/address-form\\.utils$': '<rootDir>/test/__mocks__/address-form.utils.js',
    '.*/passenger\\.validation$': '<rootDir>/test/__mocks__/passenger.validation.js',
    '^node_modules/@nevioservicecenter/design-system/(.*)$': '@nevioservicecenter/design-system',
    'material-symbols.*index\\.css$': 'identity-obj-proxy',
    '^material-symbols(.*)$': 'identity-obj-proxy'
  },
};
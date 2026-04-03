{
  "extends": ["../../apps/server/tsconfig.json", "../../apps/server/src"],
  "compilerOptions": {
    "tsBuildInfoFile": ".tsbuildinfo/jest"
  },
  "include": ["src/**/*.ts", "src/**/*.tsx", "test/**/*.ts"],
  "exclude": ["node_modules"]
}

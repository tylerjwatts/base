module.exports = {
  presets: [
    [
      '@babel/preset-env',
      {
        // Use browserslist configuration
        useBuiltIns: false,
        modules: false,
        // Don't include polyfills for modern browsers
        corejs: false,
        // Only transpile what's needed based on browserslist
        bugfixes: true,
        // Exclude transformations for features supported by modern browsers
        exclude: [
          'transform-async-to-generator',
          'transform-regenerator'
        ]
      }
    ]
  ],
  // Only use these plugins in legacy builds
  env: {
    legacy: {
      presets: [
        [
          '@babel/preset-env',
          {
            targets: {
              browsers: ['> 0.25%', 'not dead']
            },
            useBuiltIns: 'usage',
            corejs: 3
          }
        ]
      ]
    }
  }
};


module.exports = function(config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', '@angular-devkit/build-angular'],
    
    // Плагины должны быть в правильном порядке
    plugins: [
      'karma-jasmine',
      'karma-chrome-launcher',
      'karma-firefox-launcher',  // Firefox плагин
      'karma-jasmine-html-reporter',
      'karma-coverage',
      '@angular-devkit/build-angular/plugins/karma'
    ].map(plugin => require(plugin)),
    
    client: {
      jasmine: {},
      clearContext: false
    },
    
    jasmineHtmlReporter: {
      suppressAll: true
    },
    
    coverageReporter: {
      dir: require('path').join(__dirname, './coverage'),
      subdir: '.',
      reporters: [
        { type: 'html' },
        { type: 'text-summary' }
      ]
    },
    
    reporters: ['progress', 'kjhtml'],
    port: 9876,
    colors: true,
    logLevel: config.LOG_INFO,
    autoWatch: false,  // Отключаем для singleRun
    
    // ИСПРАВЛЕНО: Используем кастомный launcher
    browsers: ['FirefoxESR'],
    
    customLaunchers: {
      FirefoxESR: {
        base: 'Firefox',
        command: '/usr/bin/firefox-esr',
        prefs: {
          'network.proxy.type': 0
        }
      },
      FirefoxESRHeadless: {
        base: 'Firefox',
        command: '/usr/bin/firefox-esr',
        flags: ['-headless'],
        prefs: {
          'network.proxy.type': 0
        }
      },
      Chromium: {
        base: 'Chromium',
        flags: [
          '--disable-gpu',
          '--no-sandbox'
        ]
      },
      ChromiumHeadless: {
        base: 'Chromium',
        flags: [
          '--headless',
          '--disable-gpu',
          '--no-sandbox',
          '--remote-debugging-port=9222'
        ]
      }
    },
    
    singleRun: true,  // Запуск один раз
    restartOnFileChange: false,
    browserNoActivityTimeout: 10000
  });
};
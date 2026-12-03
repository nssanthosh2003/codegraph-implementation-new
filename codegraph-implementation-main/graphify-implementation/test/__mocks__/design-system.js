const React = require('react')

const stub = (name) => function MockComponent(props) {
  return React.createElement('div', { 'data-mock': name })
}

module.exports = {
  InputField: stub('InputField'),
  DOBPicker: stub('DOBPicker'),
  Button: stub('Button'),
  Cards: stub('Cards'),
  themeVars: {},
}

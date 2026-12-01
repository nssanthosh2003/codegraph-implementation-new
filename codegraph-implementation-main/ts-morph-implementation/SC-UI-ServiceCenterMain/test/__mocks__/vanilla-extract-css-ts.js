// Mock for vanilla-extract .css.ts files
// Returns a callable function for any property (handles recipe() exports)
// and a plain string for string coercion (handles style() exports)
function makeCallable(name) {
  var fn = function () { return name }
  fn.toString = function () { return name }
  return fn
}

module.exports = new Proxy({}, {
  get: function (target, prop) {
    return makeCallable(String(prop))
  }
})

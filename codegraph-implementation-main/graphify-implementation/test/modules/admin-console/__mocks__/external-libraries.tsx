/**
 * External library mocks for admin-console testing
 * Mocks for react-toastify, color picker, and other third-party libraries
 */

// React Toastify mock
export const mockToast = {
  success: jest.fn(),
  error: jest.fn(),
  warning: jest.fn(),
  info: jest.fn(),
  dismiss: jest.fn(),
}

export const createToastMock = () => {
  jest.mock('react-toastify', () => ({
    toast: mockToast,
    ToastContainer: () => null,
  }))
}

// Color Picker mock (@uiw/react-color)
export const mockSketchPicker = ({ onChange }: any) => (
  <div data-testid="color-picker">
    <button onClick={() => onChange({ hex: '#FF0000' })}>Pick Red</button>
    <button onClick={() => onChange({ hex: '#00FF00' })}>Pick Green</button>
    <button onClick={() => onChange({ hex: '#0000FF' })}>Pick Blue</button>
  </div>
)

export const createColorPickerMock = () => {
  jest.mock('@uiw/react-color', () => ({
    Sketch: mockSketchPicker,
  }))
}

// File upload mock
export const mockFileReader = {
  readAsDataURL: jest.fn(),
  result: 'data:image/png;base64,mockImageData',
  onload: jest.fn(),
  onerror: jest.fn(),
}

export const createFileReaderMock = () => {
  global.FileReader = jest.fn().mockImplementation(() => mockFileReader) as any
}

// LocalStorage mock
export const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}

export const createLocalStorageMock = () => {
  Object.defineProperty(window, 'localStorage', {
    value: mockLocalStorage,
    writable: true,
  })
}

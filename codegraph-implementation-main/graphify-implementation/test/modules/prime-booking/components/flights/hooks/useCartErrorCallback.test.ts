import { renderHook } from '@testing-library/react';
import { useCartErrorCallback } from '@/modules/prime-booking/components/flights/hooks/useCartErrorCallback';
import * as cartUtils from '@/modules/prime-booking/components/flights/utils/one-shot-cart-utils';

jest.mock('@/modules/prime-booking/components/flights/utils/one-shot-cart-utils', () => ({
  setCartErrorCallback: jest.fn()
}));

describe('useCartErrorCallback', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should set up cart error callback on mount', () => {
    const setCartErrorMessage = jest.fn();

    renderHook(() => useCartErrorCallback(setCartErrorMessage));

    expect(cartUtils.setCartErrorCallback).toHaveBeenCalledTimes(1);
    expect(cartUtils.setCartErrorCallback).toHaveBeenCalledWith(expect.any(Function));
  });

  it('should call setCartErrorMessage when callback is triggered', () => {
    const setCartErrorMessage = jest.fn();
    let capturedCallback: ((message: string) => void) | null = null;

    (cartUtils.setCartErrorCallback as jest.Mock).mockImplementation((callback) => {
      capturedCallback = callback;
    });

    renderHook(() => useCartErrorCallback(setCartErrorMessage));

    expect(capturedCallback).not.toBeNull();

    // Trigger the callback
    if (capturedCallback) {
      capturedCallback('Test error message');
    }

    expect(setCartErrorMessage).toHaveBeenCalledWith('Test error message');
  });

  it('should handle multiple error messages', () => {
    const setCartErrorMessage = jest.fn();
    let capturedCallback: ((message: string) => void) | null = null;

    (cartUtils.setCartErrorCallback as jest.Mock).mockImplementation((callback) => {
      capturedCallback = callback;
    });

    renderHook(() => useCartErrorCallback(setCartErrorMessage));

    if (capturedCallback) {
      capturedCallback('Error 1');
      capturedCallback('Error 2');
      capturedCallback('Error 3');
    }

    expect(setCartErrorMessage).toHaveBeenCalledTimes(3);
    expect(setCartErrorMessage).toHaveBeenNthCalledWith(1, 'Error 1');
    expect(setCartErrorMessage).toHaveBeenNthCalledWith(2, 'Error 2');
    expect(setCartErrorMessage).toHaveBeenNthCalledWith(3, 'Error 3');
  });

  it('should only set callback once even with re-renders', () => {
    const setCartErrorMessage = jest.fn();

    const { rerender } = renderHook(() => useCartErrorCallback(setCartErrorMessage));

    expect(cartUtils.setCartErrorCallback).toHaveBeenCalledTimes(1);

    rerender();
    rerender();

    // Should still be called only once due to dependency array
    expect(cartUtils.setCartErrorCallback).toHaveBeenCalledTimes(1);
  });

  it('should update callback when setCartErrorMessage changes', () => {
    const setCartErrorMessage1 = jest.fn();
    const setCartErrorMessage2 = jest.fn();

    const { rerender } = renderHook(
      ({ setter }) => useCartErrorCallback(setter),
      { initialProps: { setter: setCartErrorMessage1 } }
    );

    expect(cartUtils.setCartErrorCallback).toHaveBeenCalledTimes(1);

    rerender({ setter: setCartErrorMessage2 });

    expect(cartUtils.setCartErrorCallback).toHaveBeenCalledTimes(2);
  });

  it('should handle empty error messages', () => {
    const setCartErrorMessage = jest.fn();
    let capturedCallback: ((message: string) => void) | null = null;

    (cartUtils.setCartErrorCallback as jest.Mock).mockImplementation((callback) => {
      capturedCallback = callback;
    });

    renderHook(() => useCartErrorCallback(setCartErrorMessage));

    if (capturedCallback) {
      capturedCallback('');
    }

    expect(setCartErrorMessage).toHaveBeenCalledWith('');
  });

  it('should handle special characters in error messages', () => {
    const setCartErrorMessage = jest.fn();
    let capturedCallback: ((message: string) => void) | null = null;

    (cartUtils.setCartErrorCallback as jest.Mock).mockImplementation((callback) => {
      capturedCallback = callback;
    });

    renderHook(() => useCartErrorCallback(setCartErrorMessage));

    const specialMessage = 'Error: <script>alert("test")</script>';

    if (capturedCallback) {
      capturedCallback(specialMessage);
    }

    expect(setCartErrorMessage).toHaveBeenCalledWith(specialMessage);
  });

  it('should handle long error messages', () => {
    const setCartErrorMessage = jest.fn();
    let capturedCallback: ((message: string) => void) | null = null;

    (cartUtils.setCartErrorCallback as jest.Mock).mockImplementation((callback) => {
      capturedCallback = callback;
    });

    renderHook(() => useCartErrorCallback(setCartErrorMessage));

    const longMessage = 'A'.repeat(1000);

    if (capturedCallback) {
      capturedCallback(longMessage);
    }

    expect(setCartErrorMessage).toHaveBeenCalledWith(longMessage);
  });
});

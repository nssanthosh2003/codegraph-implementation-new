import { useEffect } from 'react';
import { setCartErrorCallback } from '../utils/one-shot-cart-utils';

/**
 * Custom hook to set up cart error callback
 */
export const useCartErrorCallback = (
  setCartErrorMessage: React.Dispatch<React.SetStateAction<string | null>>
) => {
  useEffect(() => {
    setCartErrorCallback((message: string) => {
      setCartErrorMessage(message);
    });
  }, [setCartErrorMessage]);
};

import {
  useFloating,
  useInteractions,
  useHover,
  useClick,
  useDismiss,
  flip,
  shift,
  offset,
  autoUpdate,
} from '@floating-ui/react';
import { useState } from 'react';

export const usePricePopup = () => {
  const [isOpen, setIsOpen] = useState(false);

  const { refs, floatingStyles, context, placement } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    strategy: 'fixed',
    placement: 'right',
    whileElementsMounted: autoUpdate,
    middleware: [offset(8), flip(), shift({ padding: 8 })],
  });

  const hover = useHover(context, { move: false });
  const click = useClick(context);
  const dismiss = useDismiss(context);

  const { getReferenceProps, getFloatingProps } = useInteractions([hover, click, dismiss]);

  return {
    isOpen,
    setIsOpen,
    refs,
    floatingStyles,
    placement,
    getReferenceProps,
    getFloatingProps,
  };
};

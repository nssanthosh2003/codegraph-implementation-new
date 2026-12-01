import { act, renderHook } from '@testing-library/react';
import { usePricePopup } from '@/modules/prime-booking/components/flights/hooks/usePricePopup';

const mockUseFloating = jest.fn();
const mockUseInteractions = jest.fn();

jest.mock('@floating-ui/react', () => ({
  useFloating: (...args: unknown[]) => mockUseFloating(...args),
  useInteractions: (...args: unknown[]) => mockUseInteractions(...args),
  useHover: jest.fn(() => ({ type: 'hover' })),
  useClick: jest.fn(() => ({ type: 'click' })),
  useDismiss: jest.fn(() => ({ type: 'dismiss' })),
  flip: jest.fn(() => ({ name: 'flip' })),
  shift: jest.fn(() => ({ name: 'shift' })),
  offset: jest.fn(() => ({ name: 'offset' })),
  autoUpdate: jest.fn(),
}));

describe('usePricePopup', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseFloating.mockReturnValue({
      refs: { setReference: jest.fn(), setFloating: jest.fn() },
      floatingStyles: { position: 'fixed' },
      context: { open: false },
      placement: 'right',
    });
    mockUseInteractions.mockReturnValue({
      getReferenceProps: jest.fn(() => ({ 'data-reference': true })),
      getFloatingProps: jest.fn(() => ({ 'data-floating': true })),
    });
  });

  it('initializes closed and returns Floating UI properties', () => {
    const { result } = renderHook(() => usePricePopup());

    expect(result.current.isOpen).toBe(false);
    expect(result.current.placement).toBe('right');
    expect(result.current.floatingStyles).toEqual({ position: 'fixed' });
    expect(result.current.getReferenceProps()).toEqual({ 'data-reference': true });
    expect(result.current.getFloatingProps()).toEqual({ 'data-floating': true });
  });

  it('opens and closes through setIsOpen', () => {
    mockUseFloating.mockImplementation(({ open }: { open: boolean }) => ({
      refs: { setReference: jest.fn(), setFloating: jest.fn() },
      floatingStyles: { position: 'fixed' },
      context: { open },
      placement: 'right',
    }));

    const { result } = renderHook(() => usePricePopup());

    act(() => result.current.setIsOpen(true));
    expect(result.current.isOpen).toBe(true);

    act(() => result.current.setIsOpen(false));
    expect(result.current.isOpen).toBe(false);
  });

  it('configures fixed placement and interaction middleware', () => {
    renderHook(() => usePricePopup());

    const floatingConfig = mockUseFloating.mock.calls[0][0];
    expect(floatingConfig).toEqual(expect.objectContaining({
      open: false,
      strategy: 'fixed',
      placement: 'right',
    }));
    expect(floatingConfig.middleware).toHaveLength(3);
  });
});

/* Legacy usePricePopup API tests replaced above by the Floating UI contract tests:

describe('usePricePopup', () => {
  beforeEach(() => {
    // Mock getBoundingClientRect
    Element.prototype.getBoundingClientRect = jest.fn(() => ({
      top: 100,
      left: 200,
      right: 300,
      bottom: 150,
      width: 100,
      height: 50,
      x: 200,
      y: 100,
      toJSON: () => {}
    }));

    // Mock window dimensions
    Object.defineProperty(window, 'innerWidth', { writable: true, value: 1024 });
    Object.defineProperty(window, 'innerHeight', { writable: true, value: 768 });
    Object.defineProperty(window, 'scrollX', { writable: true, value: 0 });
    Object.defineProperty(window, 'scrollY', { writable: true, value: 0 });
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('should initialize with null values', () => {
    const { result } = renderHook(() => usePricePopup());

    expect(result.current.activeTooltipIndex).toBeNull();
    expect(result.current.popupPosition).toBeNull();
    expect(result.current.modalRef.current).toBeNull();
  });

  it('should handle icon click and set active tooltip', () => {
    const { result } = renderHook(() => usePricePopup());

    const mockIconElement = document.createElement('div');
    result.current.iconRefs.current[0] = mockIconElement;

    const mockEvent = {
      stopPropagation: jest.fn(),
      preventDefault: jest.fn()
    } as any;

    act(() => {
      result.current.handleIconClick(0, mockEvent);
    });

    expect(mockEvent.stopPropagation).toHaveBeenCalled();
    expect(mockEvent.preventDefault).toHaveBeenCalled();
    expect(result.current.activeTooltipIndex).toBe(0);
    expect(result.current.popupPosition).not.toBeNull();
  });

  it('should close popup when clicking same icon', () => {
    const { result } = renderHook(() => usePricePopup());

    const mockIconElement = document.createElement('div');
    result.current.iconRefs.current[0] = mockIconElement;

    const mockEvent = {
      stopPropagation: jest.fn(),
      preventDefault: jest.fn()
    } as any;

    // Open popup
    act(() => {
      result.current.handleIconClick(0, mockEvent);
    });

    expect(result.current.activeTooltipIndex).toBe(0);

    // Close popup
    act(() => {
      result.current.handleIconClick(0, mockEvent);
    });

    expect(result.current.activeTooltipIndex).toBeNull();
    expect(result.current.popupPosition).toBeNull();
  });

  it('should switch to different tooltip when clicking another icon', () => {
    const { result } = renderHook(() => usePricePopup());

    const mockIconElement1 = document.createElement('div');
    const mockIconElement2 = document.createElement('div');
    result.current.iconRefs.current[0] = mockIconElement1;
    result.current.iconRefs.current[1] = mockIconElement2;

    const mockEvent = {
      stopPropagation: jest.fn(),
      preventDefault: jest.fn()
    } as any;

    // Open first tooltip
    act(() => {
      result.current.handleIconClick(0, mockEvent);
    });

    expect(result.current.activeTooltipIndex).toBe(0);

    // Switch to second tooltip
    act(() => {
      result.current.handleIconClick(1, mockEvent);
    });

    expect(result.current.activeTooltipIndex).toBe(1);
  });

  it('should close popup using closePopup function', () => {
    const { result } = renderHook(() => usePricePopup());

    const mockIconElement = document.createElement('div');
    result.current.iconRefs.current[0] = mockIconElement;

    const mockEvent = {
      stopPropagation: jest.fn(),
      preventDefault: jest.fn()
    } as any;

    // Open popup
    act(() => {
      result.current.handleIconClick(0, mockEvent);
    });

    expect(result.current.activeTooltipIndex).toBe(0);

    // Close using closePopup
    act(() => {
      result.current.closePopup();
    });

    expect(result.current.activeTooltipIndex).toBeNull();
    expect(result.current.popupPosition).toBeNull();
  });

  it('should calculate popup position on right side by default', () => {
    const { result } = renderHook(() => usePricePopup());

    const mockIconElement = document.createElement('div');
    result.current.iconRefs.current[0] = mockIconElement;

    const mockEvent = {
      stopPropagation: jest.fn(),
      preventDefault: jest.fn()
    } as any;

    act(() => {
      result.current.handleIconClick(0, mockEvent);
    });

    expect(result.current.popupPosition).not.toBeNull();
    expect(result.current.popupPosition?.isLeftAligned).toBe(false);
  });

  it('should position popup on left when would overflow right', () => {
    // Mock icon near right edge
    Element.prototype.getBoundingClientRect = jest.fn(() => ({
      top: 100,
      left: 900,
      right: 1000,
      bottom: 150,
      width: 100,
      height: 50,
      x: 900,
      y: 100,
      toJSON: () => {}
    }));

    const { result } = renderHook(() => usePricePopup());

    const mockIconElement = document.createElement('div');
    result.current.iconRefs.current[0] = mockIconElement;

    const mockEvent = {
      stopPropagation: jest.fn(),
      preventDefault: jest.fn()
    } as any;

    act(() => {
      result.current.handleIconClick(0, mockEvent);
    });

    expect(result.current.popupPosition?.isLeftAligned).toBe(true);
  });

  it('should handle missing icon element gracefully', () => {
    const { result } = renderHook(() => usePricePopup());

    const mockEvent = {
      stopPropagation: jest.fn(),
      preventDefault: jest.fn()
    } as any;

    act(() => {
      result.current.handleIconClick(0, mockEvent);
    });

    expect(result.current.activeTooltipIndex).toBeNull();
    expect(result.current.popupPosition).toBeNull();
  });

  it('should cleanup event listeners on unmount', () => {
    const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');

    const { result, unmount } = renderHook(() => usePricePopup());

    const mockIconElement = document.createElement('div');
    result.current.iconRefs.current[0] = mockIconElement;

    const mockEvent = {
      stopPropagation: jest.fn(),
      preventDefault: jest.fn()
    } as any;

    act(() => {
      result.current.handleIconClick(0, mockEvent);
    });

    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalled();
  });

  it('should open on hover and close after the leave timeout', () => {
    jest.useFakeTimers();
    const { result } = renderHook(() => usePricePopup());
    result.current.iconRefs.current[0] = document.createElement('div');

    act(() => result.current.handleIconMouseEnter(0));
    expect(result.current.activeTooltipIndex).toBe(0);

    act(() => {
      result.current.handleIconMouseLeave();
      jest.advanceTimersByTime(120);
    });
    expect(result.current.activeTooltipIndex).toBeNull();
  });

  it('should cancel a pending close when entering the popup', () => {
    jest.useFakeTimers();
    const { result } = renderHook(() => usePricePopup());
    result.current.iconRefs.current[0] = document.createElement('div');

    act(() => {
      result.current.handleIconMouseEnter(0);
      result.current.handleIconMouseLeave();
      result.current.handlePopupMouseEnter();
      jest.advanceTimersByTime(120);
    });

    expect(result.current.activeTooltipIndex).toBe(0);
  });

  it('should close an unlocked popup when leaving it', () => {
    const { result } = renderHook(() => usePricePopup());
    result.current.iconRefs.current[0] = document.createElement('div');

    act(() => result.current.handleIconMouseEnter(0));
    act(() => result.current.handlePopupMouseLeave());

    expect(result.current.activeTooltipIndex).toBeNull();
  });

  it('should keep a locked popup open during mouse leave events', () => {
    const { result } = renderHook(() => usePricePopup());
    result.current.iconRefs.current[0] = document.createElement('div');
    const event = { stopPropagation: jest.fn(), preventDefault: jest.fn() } as any;

    act(() => result.current.handleIconClick(0, event));
    act(() => {
      result.current.handleIconMouseLeave();
      result.current.handlePopupMouseLeave();
    });

    expect(result.current.activeTooltipIndex).toBe(0);
  });

  it('should close on Escape and an outside mouse click', () => {
    const { result } = renderHook(() => usePricePopup());
    result.current.iconRefs.current[0] = document.createElement('div');
    result.current.modalRef.current = document.createElement('div');
    const event = { stopPropagation: jest.fn(), preventDefault: jest.fn() } as any;

    act(() => result.current.handleIconClick(0, event));
    act(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
    expect(result.current.activeTooltipIndex).toBeNull();

    act(() => result.current.handleIconClick(0, event));
    act(() => document.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })));
    expect(result.current.activeTooltipIndex).toBeNull();
  });

  it('should not close when clicking inside the modal', () => {
    const { result } = renderHook(() => usePricePopup());
    const modal = document.createElement('div');
    const child = document.createElement('span');
    modal.appendChild(child);
    result.current.modalRef.current = modal;
    result.current.iconRefs.current[0] = document.createElement('div');
    const event = { stopPropagation: jest.fn(), preventDefault: jest.fn() } as any;

    act(() => result.current.handleIconClick(0, event));
    act(() => child.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })));

    expect(result.current.activeTooltipIndex).toBe(0);
  });

  it('should recalculate position on resize', () => {
    const { result } = renderHook(() => usePricePopup());
    const icon = document.createElement('div');
    result.current.iconRefs.current[0] = icon;
    const event = { stopPropagation: jest.fn(), preventDefault: jest.fn() } as any;

    act(() => result.current.handleIconClick(0, event));
    (icon.getBoundingClientRect as jest.Mock).mockReturnValue({
      top: 200, left: 300, right: 350, bottom: 250, width: 50, height: 50,
    });
    act(() => window.dispatchEvent(new Event('resize')));

    expect(result.current.popupPosition?.left).toBe(358);
  });

  it('should clamp popup position near the top and bottom edges', () => {
    Element.prototype.getBoundingClientRect = jest.fn(() => ({
      top: -20, left: 200, right: 250, bottom: 30, width: 50, height: 50,
      x: 200, y: -20, toJSON: () => {},
    }));
    const { result } = renderHook(() => usePricePopup());
    result.current.iconRefs.current[0] = document.createElement('div');
    const event = { stopPropagation: jest.fn(), preventDefault: jest.fn() } as any;

    act(() => result.current.handleIconClick(0, event));
    expect(result.current.popupPosition?.top).toBe(10);

    act(() => result.current.closePopup());
    Element.prototype.getBoundingClientRect = jest.fn(() => ({
      top: 740, left: 200, right: 250, bottom: 790, width: 50, height: 50,
      x: 200, y: 740, toJSON: () => {},
    }));
    result.current.iconRefs.current[1] = document.createElement('div');
    act(() => result.current.handleIconClick(1, event));
    expect(result.current.popupPosition?.top).toBeLessThanOrEqual(638);
  });

  it('should position above when more space exists above the icon', () => {
    Object.defineProperty(window, 'innerHeight', { writable: true, value: 500 });
    Element.prototype.getBoundingClientRect = jest.fn(() => ({
      top: 450, left: 200, right: 250, bottom: 500, width: 50, height: 50,
      x: 200, y: 450, toJSON: () => {},
    }));
    const { result } = renderHook(() => usePricePopup());
    result.current.iconRefs.current[0] = document.createElement('div');

    act(() => result.current.handleIconClick(0, {
      stopPropagation: jest.fn(), preventDefault: jest.fn(),
    } as any));

    expect(result.current.popupPosition?.top).toBe(322);
  });

  it('should stay right-aligned when there is no room on the left', () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, value: 250 });
    Element.prototype.getBoundingClientRect = jest.fn(() => ({
      top: 100, left: 100, right: 200, bottom: 150, width: 100, height: 50,
      x: 100, y: 100, toJSON: () => {},
    }));
    const { result } = renderHook(() => usePricePopup());
    result.current.iconRefs.current[0] = document.createElement('div');

    act(() => result.current.handleIconClick(0, {
      stopPropagation: jest.fn(), preventDefault: jest.fn(),
    } as any));

    expect(result.current.popupPosition?.isLeftAligned).toBe(false);
  });

  it('should clear a pending hover timeout before click and close', () => {
    jest.useFakeTimers();
    const clearTimeoutSpy = jest.spyOn(global, 'clearTimeout');
    const { result } = renderHook(() => usePricePopup());
    result.current.iconRefs.current[0] = document.createElement('div');

    act(() => {
      result.current.handleIconMouseEnter(0);
      result.current.handleIconMouseLeave();
      result.current.handleIconClick(0, {
        stopPropagation: jest.fn(), preventDefault: jest.fn(),
      } as any);
      result.current.handleIconMouseLeave();
      result.current.closePopup();
    });

    expect(clearTimeoutSpy).toHaveBeenCalled();
  });

  it('should ignore hover while locked and missing icons during resize', () => {
    const { result } = renderHook(() => usePricePopup());
    result.current.iconRefs.current[0] = document.createElement('div');
    const event = { stopPropagation: jest.fn(), preventDefault: jest.fn() } as any;

    act(() => result.current.handleIconClick(0, event));
    act(() => {
      result.current.handleIconMouseEnter(1);
      result.current.iconRefs.current[0] = null;
      window.dispatchEvent(new Event('resize'));
    });

    expect(result.current.activeTooltipIndex).toBe(0);
  });

  it('should ignore outside clicks when no modal is assigned', () => {
    const { result } = renderHook(() => usePricePopup());
    result.current.iconRefs.current[0] = document.createElement('div');

    act(() => result.current.handleIconClick(0, {
      stopPropagation: jest.fn(), preventDefault: jest.fn(),
    } as any));
    act(() => document.dispatchEvent(new MouseEvent('mousedown')));

    expect(result.current.activeTooltipIndex).toBe(0);
  });

  it('should clamp to the screen bottom when there is not enough room above', () => {
    Object.defineProperty(window, 'innerHeight', { writable: true, value: 150 });
    Element.prototype.getBoundingClientRect = jest.fn(() => ({
      top: 100, left: 20, right: 70, bottom: 150, width: 50, height: 50,
      x: 20, y: 100, toJSON: () => {},
    }));
    const { result } = renderHook(() => usePricePopup());
    result.current.iconRefs.current[0] = document.createElement('div');

    act(() => result.current.handleIconClick(0, {
      stopPropagation: jest.fn(), preventDefault: jest.fn(),
    } as any));

    expect(result.current.popupPosition?.top).toBe(20);
  });

  it('should ignore hover for a missing icon and ignore non-Escape keys', () => {
    const { result } = renderHook(() => usePricePopup());
    result.current.iconRefs.current[0] = document.createElement('div');

    act(() => result.current.handleIconMouseEnter(1));
    expect(result.current.activeTooltipIndex).toBeNull();

    act(() => result.current.handleIconClick(0, {
      stopPropagation: jest.fn(), preventDefault: jest.fn(),
    } as any));
    act(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })));

    expect(result.current.activeTooltipIndex).toBe(0);
  });
*/

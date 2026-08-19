interface Window {
  fbq: (...args: any[]) => void;

  checkoutElements?: {
    init: (
      type: string,
      options: Record<string, any>,
    ) => {
      mount: (selector: string) => void;
    };
  };
}

function fbq(...args: any[]): void;
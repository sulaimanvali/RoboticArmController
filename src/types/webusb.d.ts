export {};

declare global {
  interface USBControlTransferParameters {
    requestType: 'standard' | 'class' | 'vendor';
    recipient: 'device' | 'interface' | 'endpoint' | 'other';
    request: number;
    value: number;
    index: number;
  }

  interface USBOutTransferResult {
    bytesWritten: number;
    status: 'ok' | 'stall' | 'babble';
  }

  interface USBDevice {
    readonly vendorId: number;
    readonly productId: number;
    readonly productName?: string;
    readonly manufacturerName?: string;
    readonly serialNumber?: string;
    readonly configuration: { configurationValue: number } | null;
    readonly opened: boolean;
    open(): Promise<void>;
    close(): Promise<void>;
    selectConfiguration(configurationValue: number): Promise<void>;
    claimInterface(interfaceNumber: number): Promise<void>;
    controlTransferOut(
      setup: USBControlTransferParameters,
      data?: BufferSource
    ): Promise<USBOutTransferResult>;
  }

  interface USBDeviceFilter {
    vendorId?: number;
    productId?: number;
    classCode?: number;
    subclassCode?: number;
    protocolCode?: number;
    serialNumber?: string;
  }

  interface USBConnectionEvent extends Event {
    readonly device: USBDevice;
  }

  interface USB {
    requestDevice(options: { filters: USBDeviceFilter[] }): Promise<USBDevice>;
    getDevices(): Promise<USBDevice[]>;
    addEventListener(
      type: 'connect' | 'disconnect',
      listener: (event: USBConnectionEvent) => void
    ): void;
    removeEventListener(
      type: 'connect' | 'disconnect',
      listener: (event: USBConnectionEvent) => void
    ): void;
  }

  interface Navigator {
    readonly usb?: USB;
  }
}

export const VENDOR_ID = 0x1267;

export const USB_SETUP: USBControlTransferParameters = {
  requestType: 'vendor',
  recipient: 'device',
  request: 0x06,
  value: 0x0100,
  index: 0x0000,
};

export type JointPartId =
  | 'part-led'
  | 'part-grip'
  | 'part-wrist'
  | 'part-elbow'
  | 'part-shoulder'
  | 'part-base';

export interface ControlKeyDef {
  id: string;
  label: string;
  byte: 0 | 1 | 2;
  mask: number;
  wide?: boolean;
  toggle?: boolean;
  arrow?: string;
  oppositeId?: string;
}

export interface ControlGroupDef {
  part: JointPartId;
  name: string;
  keys: ControlKeyDef[];
}

export const CONTROL_GROUPS: ControlGroupDef[] = [
  {
    part: 'part-led',
    name: 'Light',
    keys: [{ id: 'led-toggle', label: 'LED', byte: 2, mask: 0x01, wide: true, toggle: true }],
  },
  {
    part: 'part-grip',
    name: 'Grip',
    keys: [
      { id: 'grip-open', label: 'Open', byte: 0, mask: 0x02, arrow: 'arr-grip-open', oppositeId: 'grip-close' },
      { id: 'grip-close', label: 'Close', byte: 0, mask: 0x01, arrow: 'arr-grip-close', oppositeId: 'grip-open' },
    ],
  },
  {
    part: 'part-wrist',
    name: 'Wrist',
    keys: [
      { id: 'wrist-up', label: 'Up', byte: 0, mask: 0x04, arrow: 'arr-wrist-up', oppositeId: 'wrist-down' },
      { id: 'wrist-down', label: 'Down', byte: 0, mask: 0x08, arrow: 'arr-wrist-down', oppositeId: 'wrist-up' },
    ],
  },
  {
    part: 'part-elbow',
    name: 'Elbow',
    keys: [
      { id: 'elbow-up', label: 'Up', byte: 0, mask: 0x10, arrow: 'arr-elbow-up', oppositeId: 'elbow-down' },
      { id: 'elbow-down', label: 'Down', byte: 0, mask: 0x20, arrow: 'arr-elbow-down', oppositeId: 'elbow-up' },
    ],
  },
  {
    part: 'part-shoulder',
    name: 'Shoulder',
    keys: [
      { id: 'shoulder-back', label: 'Back', byte: 0, mask: 0x40, arrow: 'arr-shoulder-back', oppositeId: 'shoulder-fwd' },
      { id: 'shoulder-fwd', label: 'Forward', byte: 0, mask: 0x80, arrow: 'arr-shoulder-fwd', oppositeId: 'shoulder-back' },
    ],
  },
  {
    part: 'part-base',
    name: 'Base',
    keys: [
      { id: 'base-left', label: 'Left', byte: 1, mask: 0x02, arrow: 'arr-base-left', oppositeId: 'base-right' },
      { id: 'base-right', label: 'Right', byte: 1, mask: 0x01, arrow: 'arr-base-right', oppositeId: 'base-left' },
    ],
  },
];

export const ALL_KEY_DEFS: ControlKeyDef[] = CONTROL_GROUPS.flatMap((g) => g.keys);

export interface ArmPose {
  baseDeg: number;     // -135 to +135 (visual swivel)
  shoulderDeg: number; // -40 to +45
  elbowDeg: number;    // -45 to +50
  wristDeg: number;    // -45 to +45
  gripOpen: number;    // 0 (closed) to 1 (wide open)
}

export const DEFAULT_POSE: ArmPose = {
  baseDeg: 0,
  shoulderDeg: 0,
  elbowDeg: 0,
  wristDeg: 0,
  gripOpen: 0.55,
};

export interface SequenceStep {
  byte0: number;
  byte1: number;
  byte2: number;
  durationMs: number;
  label: string;
}

export interface ArmSequence {
  id: string;
  name: string;
  builtIn?: boolean;
  steps: SequenceStep[];
}

export type ConnectionMode = 'disconnected' | 'usb' | 'practice';

export type AppTab = 'control' | 'sequences' | 'hardware' | 'setup';

import { PropertyInspection } from "./PropertyHistory";
import { MediaType } from "./PropertyMedia";

export interface Inspection extends PropertyInspection {
  contractId: string;
  type: "ENTRY" | "EXIT";
}

export type InspectionData = Omit<Inspection, "type">;

abstract class BaseInspection implements Inspection {
  id!: string;
  propertyId!: string;
  contractId!: string;
  inspectedAt!: number;
  description!: string;
  reportReference!: string | null;
  createdAt!: number;
  abstract readonly type: Inspection["type"];

  protected constructor(data: InspectionData) {
    Object.assign(this, data);
  }
}

export class EntryInspection extends BaseInspection {
  readonly type = "ENTRY" as const;

  constructor(data: InspectionData) {
    super(data);
  }
}

export class ExitInspection extends BaseInspection {
  readonly type = "EXIT" as const;

  constructor(data: InspectionData) {
    super(data);
  }
}

export interface InspectionMedia {
  id: string;
  inspectionId: string;
  type: MediaType;
  fileName: string;
  filePath: string;
  mimeType: string;
  size: number;
  createdAt: number;
}

export interface InspectionDetails extends Inspection {
  media: InspectionMedia[];
}

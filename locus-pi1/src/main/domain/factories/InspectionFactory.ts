import { EntryInspection, ExitInspection, Inspection, InspectionData } from "../entities/Inspection";

export class InspectionFactory {
  static create(type: Inspection["type"], data: InspectionData): Inspection {
    switch (type) {
      case "ENTRY":
        return new EntryInspection(data);
      case "EXIT":
        return new ExitInspection(data);
      default: {
        const exhaustiveCheck: never = type;
        throw new Error(`Unsupported inspection type: ${exhaustiveCheck}`);
      }
    }
  }
}

import { GetInspection } from "../use-cases/GetInspection";
import { ListInspections, ListInspectionsDTO } from "../use-cases/ListInspections";
import { RecordEntryInspection, RecordEntryInspectionDTO } from "../use-cases/RecordEntryInspection";
import { RecordExitInspection, RecordExitInspectionDTO } from "../use-cases/RecordExitInspection";

export class InspectionController {
  constructor(
    private readonly getInspection: GetInspection,
    private readonly listInspections: ListInspections,
    private readonly recordEntryInspection: RecordEntryInspection,
    private readonly recordExitInspection: RecordExitInspection,
  ) {}

  get(id: string) {
    return this.getInspection.execute(id);
  }

  list(data: ListInspectionsDTO) {
    return this.listInspections.execute(data);
  }

  recordEntry(data: RecordEntryInspectionDTO) {
    return this.recordEntryInspection.execute(data);
  }

  recordExit(data: RecordExitInspectionDTO) {
    return this.recordExitInspection.execute(data);
  }
}

import { ipcMain } from "electron";
import { RecordEntryInspection, RecordEntryInspectionDTO } from "../../application/use-cases/RecordEntryInspection";
import { DrizzleInspectionRepository } from "../../infrastructure/repositories/DrizzleInspectionRepository";
import { DrizzlePropertyRepository } from "../../infrastructure/repositories/DrizzlePropertyRepository";
import { DrizzlePropertyHistoryRepository } from "../../infrastructure/repositories/DrizzlePropertyHistoryRepository";
import { LocalFileStorage } from "../../infrastructure/filesystem/LocalFileStorage";
import { InspectionController } from "../../application/controllers/InspectionController";
import { GetInspection } from "../../application/use-cases/GetInspection";
import { ListInspections } from "../../application/use-cases/ListInspections";
import { RecordExitInspection } from "../../application/use-cases/RecordExitInspection";

export function registerInspectionEntryIpc() {
  const inspections = new DrizzleInspectionRepository();
  const properties = new DrizzlePropertyRepository();
  const history = new DrizzlePropertyHistoryRepository();
  const controller = new InspectionController(
    new GetInspection(inspections),
    new ListInspections(inspections, properties, history),
    new RecordEntryInspection(inspections, properties, history, new LocalFileStorage()),
    new RecordExitInspection(inspections, properties, history, new LocalFileStorage()),
  );
  ipcMain.handle("inspections:record-entry", (_, data: RecordEntryInspectionDTO) => controller.recordEntry(data));
}

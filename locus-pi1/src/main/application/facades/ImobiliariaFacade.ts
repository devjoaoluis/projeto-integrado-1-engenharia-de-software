import { GetRental } from "../use-cases/GetRental";
import { GetRentalTerminationSummary } from "../use-cases/GetRentalTerminationSummary";

export class ImobiliariaFacade {
  constructor(
    private readonly getRental: GetRental,
    private readonly getTerminationSummary: GetRentalTerminationSummary,
  ) {}

  async getRentalOverview(rentalId: string) {
    const [rental, terminationSummary] = await Promise.all([
      this.getRental.execute(rentalId),
      this.getTerminationSummary.execute(rentalId),
    ]);

    return { rental, terminationSummary };
  }
}

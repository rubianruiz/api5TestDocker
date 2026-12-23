import { ConfigService } from "@nestjs/config";
import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { InjectModel } from "@nestjs/sequelize";
import { State } from "../../../../../infrastructure/persistence/api5TestDocker/configuration/State";
import { GetByIdStateDTO } from "../../../DTO/queries/StateQueriesDTO";

@QueryHandler(GetByIdStateDTO)
export class GetByIdState implements IQueryHandler<GetByIdStateDTO> {
    constructor(@InjectModel(State, new ConfigService().get<string>('database_database_name')) private readonly state: typeof State) {
    }

    public async execute(query: GetByIdStateDTO): Promise<State> {

        return await this.state.findByPk(query.Id);

    }
}

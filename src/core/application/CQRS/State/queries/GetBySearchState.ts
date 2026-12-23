import { ConfigService } from "@nestjs/config";
import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { InjectModel } from "@nestjs/sequelize";
import { Op } from "sequelize";
import { State } from "../../../../../infrastructure/persistence/api5TestDocker/configuration/State";
import { GetBySearchStateDTO } from "../../../DTO/queries/StateQueriesDTO";

@QueryHandler(GetBySearchStateDTO)
export class GetBySearchState implements IQueryHandler<GetBySearchStateDTO> {
    constructor(@InjectModel(State, new ConfigService().get<string>('database_database_name')) private readonly state: typeof State) {
    }

    public async execute(query: GetBySearchStateDTO): Promise<State[]> {

        const { propertyName, searchExpression } = query;
        return await this.state.findAll({
            where: {
                [propertyName]: {
                    [Op.like]: searchExpression
                }
            }
        });

    }
}

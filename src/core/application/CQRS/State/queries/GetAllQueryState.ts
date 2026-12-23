import { ConfigService } from "@nestjs/config";
import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { ElasticsearchService } from "@nestjs/elasticsearch";
import { InjectModel } from "@nestjs/sequelize";
import { State } from "../../../../../infrastructure/persistence/api5TestDocker/configuration/State";
import { GetAllPaginatedStateDTO } from "../../../DTO/queries/StateQueriesDTO";

@QueryHandler(GetAllPaginatedStateDTO)
export class GetAllQueryState implements IQueryHandler<GetAllPaginatedStateDTO> {
    constructor(@InjectModel(State, new ConfigService().get<string>('database_database_name')) private readonly state: typeof State, private readonly elasticsearchService: ElasticsearchService) {
    }

    public async execute(command: GetAllPaginatedStateDTO): Promise<State[]> {

        const body = await this.elasticsearchService.search({
            index: 'state',
            body: {
                from: (command.page - 1) * command.limit,
                size: command.limit,
            },
        });
        return body.hits.hits.map((data) =>
            this.state.build(data._source as any, { isNewRecord: false }),
        );

    }
}

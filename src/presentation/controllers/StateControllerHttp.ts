import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiTags, OmitType } from '@nestjs/swagger';
import { ParamIdDtoValidatorCqrsService } from 'param-id-validator';
import { CreateActionDTOState } from 'src/core/application/DTO/http/State/CreateActionDTOState';
import { DeleteActionDTOState } from 'src/core/application/DTO/http/State/DeleteActionDTOState';
import { UpdateActionDTOState } from 'src/core/application/DTO/http/State/UpdateActionDTOState';
import {
  GetAllPaginatedStateDTO,
  GetByIdStateDTO,
} from 'src/core/application/DTO/queries/StateQueriesDTO';
import { State } from 'src/infrastructure/persistence/api5TestDocker/configuration/State';

export class StateControllerHttpOmitId extends OmitType(UpdateActionDTOState, [
  'Id',
] as const) {}

@ApiTags('state')
@Controller('state')
export class StateControllerHttp {
  public constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
    private readonly paramIdDtoValidatorCqrs: ParamIdDtoValidatorCqrsService,
  ) {}

  @Get()
  public async Get(@Query() body: GetAllPaginatedStateDTO): Promise<State[]> {
    return await this.queryBus.execute(body);
  }

  @Get(':id')
  public async GetById(@Param('id') id: string): Promise<State[]> {
    return await this.queryBus.execute(
      await this.paramIdDtoValidatorCqrs.validateIdDTO(GetByIdStateDTO, id),
    );
  }

  @Post()
  public async Post(@Body() body: CreateActionDTOState): Promise<State> {
    return await this.commandBus.execute(body);
  }

  @Patch()
  public async Patch(@Body() body: UpdateActionDTOState): Promise<State> {
    return await this.commandBus.execute(body);
  }

  @Patch(':Id')
  public async patchById(
    @Param('Id') Id: string,
    @Body() body: StateControllerHttpOmitId,
  ): Promise<State> {
    const updateData: UpdateActionDTOState = Object.assign(
      new UpdateActionDTOState(),
      { ...body, Id },
    );
    await this.paramIdDtoValidatorCqrs.validateDto(updateData);
    return await this.commandBus.execute(updateData);
  }

  @Delete(':id')
  public async Delete(@Param('id') id: string): Promise<State> {
    return await this.commandBus.execute(
      await this.paramIdDtoValidatorCqrs.validateIdDTO(
        DeleteActionDTOState,
        id,
      ),
    );
  }
}

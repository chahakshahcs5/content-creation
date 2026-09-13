import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  Logger,
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { QueryPostsDto } from './dto/query-posts.dto';

@Controller('posts')
export class PostsController {
  private readonly logger = new Logger(PostsController.name);

  constructor(private readonly postsService: PostsService) {}

  @Get()
  async findAll(@Query() query: QueryPostsDto) {
    return this.postsService.findAll(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }

  @Post(':id/publish')
  async publish(@Param('id') id: string) {
    return this.postsService.publish(id);
  }

  @Post(':id/retry')
  async retry(@Param('id') id: string) {
    return this.postsService.retry(id);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.postsService.remove(id);
  }
}

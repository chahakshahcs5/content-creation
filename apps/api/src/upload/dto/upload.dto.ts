import {
  IsString,
  IsArray,
  IsOptional,
  MaxLength,
  ArrayMaxSize,
} from 'class-validator';

export class UploadDto {
  @IsString()
  @MaxLength(2200) // Instagram caption limit
  caption: string = '';

  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(30) // Instagram hashtag limit
  @IsOptional()
  hashtags: string[] = [];

  @IsString()
  @IsOptional()
  @MaxLength(1000)
  altText?: string;

  @IsString()
  @IsOptional()
  action?: 'publish' | 'draft';
}

import {
  HTTPException,
  NotFoundException,
  UnauthorizedException,
  ForbiddenException,
  ConflictException,
  ServiceUnavailableException,
  SyntroJS,
} from 'syntrojs';
import { TinyTest } from 'syntrojs/testing';

type App = SyntroJS | TinyTest;

export function registerHttpExceptions(app: App): void {
  app.get('/ex/not-found', {
    handler: () => {
      throw new NotFoundException('Nope');
    },
  });

  app.get('/ex/unauthorized', {
    handler: () => {
      throw new UnauthorizedException('Auth needed', { 'WWW-Authenticate': 'Bearer' });
    },
  });

  app.get('/ex/forbidden', {
    handler: () => {
      throw new ForbiddenException('No access');
    },
  });

  app.get('/ex/conflict', {
    handler: () => {
      throw new ConflictException('Already exists');
    },
  });

  app.get('/ex/unavailable', {
    handler: () => {
      throw new ServiceUnavailableException('Maintenance');
    },
  });

  app.get('/ex/custom', {
    handler: () => {
      throw new HTTPException(418, 'I am a teapot', { 'X-Custom': 'yes' });
    },
  });
}



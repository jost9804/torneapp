import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

/** Every request arrives from the tunnel, so the real client is in Cloudflare's header. */
@Injectable()
export class ClientThrottlerGuard extends ThrottlerGuard {
  protected errorMessage =
    'Demasiados intentos. Espera un momento y vuelve a probar.';

  protected getTracker(req: Record<string, any>): Promise<string> {
    const forwarded: unknown = req.headers?.['cf-connecting-ip'];
    return Promise.resolve(
      typeof forwarded === 'string' && forwarded ? forwarded : String(req.ip),
    );
  }
}

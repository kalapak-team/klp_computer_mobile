<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ApiVersionMiddleware
{
    public function handle(Request $request, Closure $next, string $version = 'v1'): Response
    {
        $requestedVersion = $request->header('X-API-Version', $version);

        $response = $next($request);

        $response->headers->set('X-API-Version', $requestedVersion);

        return $response;
    }
}

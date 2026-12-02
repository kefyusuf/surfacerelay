<?php

declare(strict_types=1);

namespace SurfaceRelay\Laravel\Tests\Integration;

use Orchestra\Testbench\TestCase;
use SurfaceRelay\Laravel\Tests\Support\RegistersFilamentProviders;

final class FilamentServiceProviderRegistrationTest extends TestCase
{
    use RegistersFilamentProviders;

    public function test_filament_container_binding_is_registered_in_the_test_harness(): void
    {
        $this->assertTrue(
            $this->app->bound('filament'),
            'The Filament service provider must be registered for panel-backed integration tests.',
        );
    }
}

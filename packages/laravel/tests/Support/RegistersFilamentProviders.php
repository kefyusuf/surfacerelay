<?php

declare(strict_types=1);

namespace SurfaceRelay\Laravel\Tests\Support;

use Filament\Actions\ActionsServiceProvider;
use Filament\FilamentServiceProvider;
use Filament\Forms\FormsServiceProvider;
use Filament\Infolists\InfolistsServiceProvider;
use Filament\Notifications\NotificationsServiceProvider;
use Filament\Schemas\SchemasServiceProvider;
use Filament\Support\SupportServiceProvider;
use Filament\Tables\TablesServiceProvider;
use Filament\Widgets\WidgetsServiceProvider;
use Livewire\LivewireServiceProvider;

/**
 * Registers Filament's providers explicitly in the Testbench harness.
 *
 * Panel-backed tests resolve Filament through the container (`app('filament')`).
 * Testbench does not apply the workbench provider list to plain TestCase
 * subclasses, and Filament's own discovery changed with newer releases, so
 * relying on implicit discovery leaves the container binding absent.
 */
trait RegistersFilamentProviders
{
    /** @param \Illuminate\Foundation\Application $app */
    protected function getPackageProviders($app): array
    {
        return array_values(array_unique(array_merge(
            [
                LivewireServiceProvider::class,
                FilamentServiceProvider::class,
                ActionsServiceProvider::class,
                FormsServiceProvider::class,
                InfolistsServiceProvider::class,
                NotificationsServiceProvider::class,
                SchemasServiceProvider::class,
                SupportServiceProvider::class,
                TablesServiceProvider::class,
                WidgetsServiceProvider::class,
            ],
            $this->filamentAdditionalPackageProviders($app),
        )));
    }

    /**
     * @param \Illuminate\Foundation\Application $app
     * @return array<int, class-string<\Illuminate\Support\ServiceProvider>>
     */
    protected function filamentAdditionalPackageProviders($app): array
    {
        return [];
    }
}

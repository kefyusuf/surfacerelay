# Getting started: expose one read-only action to agents

> **Experimental project. Not an official W3C, WebMCP, MCP, Laravel, or browser-vendor project.**
> The marked application files and installation snippets are the inputs
> to the fresh registry-consumer CI job
> ([`examples/minimal-quickstart`](../../examples/minimal-quickstart/)).

This quickstart gives a Laravel + Filament application the smallest complete
SurfaceRelay path: **one read-only action** that an agent can discover and
invoke through WebMCP while the application keeps every security decision
server-side. The consumer code is intentionally small — one action class, one
explicitly exposed page method, one self-guarding browser module — and it is
the exact code the CI job installs and runs. Use a disposable local app and
synthetic orders for the walkthrough.

You will NOT find write paths, confirmation receipts, idempotency keys, output
redaction in the default example. The optional Team example below adds tenancy.
Those other features are real requirements for real
actions and are documented as later steps (see *After the quickstart*).

## Before you start

Is this the right tool for your action? Read the honest decision guide in
[when-to-use.md](when-to-use.md): stateless actions over clean endpoints are
better served by plain MCP tools; SurfaceRelay pays for itself when the
action's meaning depends on live application surface state.

## Prerequisites

| Requirement | Quick check |
| --- | --- |
| PHP 8.4 or 8.5 + Composer 2 | `php -v`, `composer -V` |
| Node 22+ and npm | `node -v` |
| A Laravel 13 app with a Filament 5 admin panel and login | you will add the code to **your own** app |
| Chrome 150+ with WebMCP available (for the browser check) | enable `chrome://flags/#enable-webmcp-testing`, or launch Chrome with `--enable-features=WebMCP` |

For the same clean starting point as CI, run these commands from a new
workspace. On an existing app, keep its framework and panel setup and run
only the SurfaceRelay Composer install and the npm commands from the app root.

<!-- quickstart:bootstrap-commands -->
```sh
composer create-project laravel/laravel quickstart '^13.0' --no-interaction --no-progress --prefer-dist
cd quickstart
composer require 'filament/filament:^5.0' 'surfacerelay/laravel:0.1.0-alpha.3' --no-interaction --no-progress --prefer-dist
php artisan filament:install --panels --no-interaction
npm install --save-exact '@surfacerelay/browser-runtime@0.1.0-alpha.3' --no-audit --no-fund
npm run build
```

The browser runtime and Laravel adapter are pinned to the exact published
alpha versions. Alpha releases make no compatibility promises. The build
command prepares the fresh Laravel application's own assets; the separate
copy below serves SurfaceRelay's published JavaScript.

**Want to see it working before writing anything?** On a machine with Docker:

```sh
bash examples/minimal-quickstart/try-it.sh
```

installs a disposable consumer (fresh registry packages, ~5 minutes), seeds
demo data and serves it on `http://127.0.0.1:8080` — then follow the printed
checklist: log in, open `/admin/quickstart-orders`, and check
`window.__quickstartRegistration` in the DevTools console (expect
`registered: true`). The script self-diagnoses the common environment failure
(Docker's port forwarder not binding published ports) instead of leaving you
with a silent timeout.

## 1. Define one read-only action

The action describes the operation without browser-specific fields. Its
dispatcher uses the application Gate to authorize the order against trusted
server-side context. The demo resolver is single-tenant; do not reuse it in
a multi-tenant application.

### `app/Actions/InspectOrder.php`

<!-- quickstart:app/Actions/InspectOrder.php -->
```php
<?php

declare(strict_types=1);

namespace App\Actions;

use Filament\Resources\Pages\Page;
use Illuminate\Contracts\Auth\Access\Gate;
use Illuminate\Contracts\Auth\Factory as AuthFactory;
use Illuminate\Contracts\Validation\Factory as ValidatorFactory;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use SurfaceRelay\Laravel\Audit\AuditEventFactory;
use SurfaceRelay\Laravel\Audit\DatabaseAuditEventStore;
use SurfaceRelay\Laravel\Audit\StructuredActionPipelineAuditor;
use SurfaceRelay\Laravel\Audit\SystemAuditClock;
use SurfaceRelay\Laravel\Auth\LaravelAuthenticatedActorResolver;
use SurfaceRelay\Laravel\Authorization\InMemoryActionAuthorizationRules;
use SurfaceRelay\Laravel\Authorization\LaravelAuthorizationRule;
use SurfaceRelay\Laravel\Authorization\LaravelGateActionAuthorizer;
use SurfaceRelay\Laravel\Confirmation\CacheConfirmationStore;
use SurfaceRelay\Laravel\Confirmation\ConfirmationScopeHasher;
use SurfaceRelay\Laravel\Confirmation\ConfirmationService;
use SurfaceRelay\Laravel\Confirmation\ConfirmationStage;
use SurfaceRelay\Laravel\Confirmation\RandomConfirmationTokenGenerator;
use SurfaceRelay\Laravel\Confirmation\SystemConfirmationClock;
use SurfaceRelay\Laravel\Contracts\ActionExecutor;
use SurfaceRelay\Laravel\Definition\ActionDefinition;
use SurfaceRelay\Laravel\Enums\ActionEffect;
use SurfaceRelay\Laravel\Enums\ActionRisk;
use SurfaceRelay\Laravel\Enums\ActionScope;
use SurfaceRelay\Laravel\Enums\ContextRequirement;
use SurfaceRelay\Laravel\Enums\IdempotencyPolicy;
use SurfaceRelay\Laravel\Enums\OutputContentTrust;
use SurfaceRelay\Laravel\Enums\OutputSensitivity;
use SurfaceRelay\Laravel\Filament\Invocation\FilamentActionGateway;
use SurfaceRelay\Laravel\Idempotency\DatabaseIdempotencyStore;
use SurfaceRelay\Laravel\Idempotency\IdempotencyClock;
use SurfaceRelay\Laravel\Idempotency\IdempotencyIntentHasher;
use SurfaceRelay\Laravel\Idempotency\IdempotencyKeyHasher;
use SurfaceRelay\Laravel\Idempotency\IdempotencyKeyValidator;
use SurfaceRelay\Laravel\Idempotency\IdempotencyReplayCodec;
use SurfaceRelay\Laravel\Idempotency\IdempotencyService;
use SurfaceRelay\Laravel\Idempotency\IdempotencyStage;
use SurfaceRelay\Laravel\OutputPolicy\OutputPolicyStage;
use SurfaceRelay\Laravel\Registry\InMemoryActionRegistry;
use SurfaceRelay\Laravel\Runtime\Context\TrustedContextComposer;
use SurfaceRelay\Laravel\Runtime\InvocationContext;
use SurfaceRelay\Laravel\Runtime\Pipeline\ActionBus;
use SurfaceRelay\Laravel\Runtime\Pipeline\ActionExecutionStage;
use SurfaceRelay\Laravel\Runtime\Pipeline\ActionPipelineOutcome;
use SurfaceRelay\Laravel\Runtime\Pipeline\AuthorizationStage;
use App\Support\FixedTenantResolver;
use SurfaceRelay\Laravel\Contracts\TenantResolver;
use SurfaceRelay\Laravel\Validation\InMemoryActionValidationRules;
use SurfaceRelay\Laravel\Validation\LaravelInputValidationStage;

/**
 * Quickstart step 1: one read-only Action Definition plus its executor.
 * Caller input is untrusted; the tenant comes from the trusted resolver and
 * the Gate re-checks the order inside that tenant on every dispatch.
 */
final class InspectOrder
{
    public static function definition(): ActionDefinition
    {
        return new ActionDefinition(
            id: 'quickstart.orders.inspect',
            version: 1,
            title: 'Inspect order',
            description: 'Read the status of one order belonging to the tenant.',
            inputSchema: [
                'type' => 'object',
                'properties' => ['order_id' => ['type' => 'integer', 'minimum' => 1]],
                'required' => ['order_id'],
                'additionalProperties' => false,
            ],
            scope: ActionScope::PageScoped,
            effect: ActionEffect::Read,
            risk: ActionRisk::Low,
            idempotency: IdempotencyPolicy::None,
            outputSensitivity: OutputSensitivity::Normal,
            outputContentTrust: OutputContentTrust::TrustedApplicationData,
            contextRequirements: [ContextRequirement::AuthenticatedActor, ContextRequirement::Tenant],
        );
    }

    public function dispatch(Page $page, array $untrustedInput): ActionPipelineOutcome
    {
        $definition = self::definition();

        $registry = new InMemoryActionRegistry();
        $registry->register($definition);

        $validation = new InMemoryActionValidationRules();
        $validation->register($definition, ['order_id' => ['required', 'integer', 'min:1']]);

        $authorization = new InMemoryActionAuthorizationRules();
        $authorization->register($definition, new LaravelAuthorizationRule(
            ability: 'view-quickstart-order',
            arguments: static fn (array $input, InvocationContext $context): array => [
                $context->require(ContextRequirement::Tenant)->value,
                (int) $input['order_id'],
            ],
        ));

        $idempotency = new IdempotencyService(
            new DatabaseIdempotencyStore(DB::connection()),
            new class implements IdempotencyClock {
                public function now(): int { return time(); }
            },
            new IdempotencyReplayCodec(),
        );

        $bus = new ActionBus(
            $registry,
            new StructuredActionPipelineAuditor(
                new AuditEventFactory(new SystemAuditClock()),
                new DatabaseAuditEventStore(DB::connection()),
            ),
            [
                new LaravelInputValidationStage(app(ValidatorFactory::class), $validation),
                new AuthorizationStage(new LaravelGateActionAuthorizer(app(Gate::class), $authorization)),
                new IdempotencyStage(new IdempotencyKeyValidator(), new IdempotencyKeyHasher(), new IdempotencyIntentHasher(), $idempotency),
                new ConfirmationStage(
                    new ConfirmationService(
                        new CacheConfirmationStore(Cache::store('file')->getStore()),
                        new SystemConfirmationClock(),
                        new RandomConfirmationTokenGenerator(),
                    ),
                    new ConfirmationScopeHasher(),
                ),
                new ActionExecutionStage(
                    new class implements ActionExecutor {
                        public function execute(ActionDefinition $definition, array $input, InvocationContext $context): mixed
                        {
                            $tenant = $context->require(ContextRequirement::Tenant)->value;
                            // Never query an order by caller-supplied ID outside the tenant.
                            $row = DB::table('quickstart_orders')
                                ->where('id', $input['order_id'])
                                ->where('tenant_id', $tenant)
                                ->first(['id', 'status']);
                            if ($row === null) {
                                throw new \LogicException('Quickstart order disappeared after authorization.');
                            }
                            return ['orderId' => (int) $row->id, 'status' => $row->status];
                        }
                    },
                    $idempotency,
                ),
                new OutputPolicyStage(),
            ],
        );

        return (new FilamentActionGateway(
            $bus,
            new TrustedContextComposer(
                new LaravelAuthenticatedActorResolver(app(AuthFactory::class), 'web'),
                app()->bound(TenantResolver::class)
                    ? app(TenantResolver::class)
                    : new FixedTenantResolver(),
            ),
        ))->dispatch(
            page: $page,
            actionId: $definition->id,
            actionVersion: $definition->version,
            input: $untrustedInput,
            surface: 'filament',
            correlationId: bin2hex(random_bytes(16)),
        );
    }
}
```

### `app/Support/FixedTenantResolver.php`

<!-- quickstart:app/Support/FixedTenantResolver.php -->
```php
<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Support\Facades\Auth;
use SurfaceRelay\Laravel\Contracts\TenantResolver;
use SurfaceRelay\Laravel\Runtime\Context\ContextProvenance;
use SurfaceRelay\Laravel\Runtime\Context\ResolvedTrustedValue;

/**
 * Quickstart step 1 (trusted context): this demo app is single-tenant, so the
 * tenant is a server-side constant — never caller input. Guests fail closed.
 * Multi-tenant apps derive this from their own membership model instead.
 */
final class FixedTenantResolver implements TenantResolver
{
    public const TENANT = 'quickstart-tenant';

    public function resolve(): ?ResolvedTrustedValue
    {
        if (Auth::guard('web')->user() === null) {
            return null;
        }

        return new ResolvedTrustedValue(
            value: self::TENANT,
            provenance: new ContextProvenance('quickstart.fixed-tenant'),
            confirmationScopeKey: self::TENANT,
        );
    }
}
```

## 2. Create the demo table and Filament page

Create these four files in the example application. Run the migration only
against the disposable demo database.

### `database/migrations/2026_10_27_000000_create_quickstart_orders.php`

<!-- quickstart:database/migrations/2026_10_27_000000_create_quickstart_orders.php -->
```php
<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('quickstart_orders', static function (Blueprint $table): void {
            $table->id();
            $table->string('tenant_id');
            $table->string('status');
            $table->index('tenant_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quickstart_orders');
    }
};
```

### `app/Models/QuickstartOrder.php`

<!-- quickstart:app/Models/QuickstartOrder.php -->
```php
<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

final class QuickstartOrder extends Model
{
    protected $table = 'quickstart_orders';
}
```

### `app/Filament/Resources/QuickstartOrders/QuickstartOrderResource.php`

<!-- quickstart:app/Filament/Resources/QuickstartOrders/QuickstartOrderResource.php -->
```php
<?php

declare(strict_types=1);

namespace App\Filament\Resources\QuickstartOrders;

use App\Filament\Resources\QuickstartOrders\Pages\ListQuickstartOrders;
use Filament\Resources\Resource;

final class QuickstartOrderResource extends Resource
{
    protected static ?string $model = \App\Models\QuickstartOrder::class;

    protected static ?string $slug = 'quickstart-orders';

    public static function getPages(): array
    {
        return [
            'index' => ListQuickstartOrders::route('/'),
        ];
    }
}
```

### `app/Filament/Resources/QuickstartOrders/Pages/ListQuickstartOrders.php`

<!-- quickstart:app/Filament/Resources/QuickstartOrders/Pages/ListQuickstartOrders.php -->
```php
<?php

declare(strict_types=1);

namespace App\Filament\Resources\QuickstartOrders\Pages;

use App\Actions\InspectOrder;
use App\Filament\Resources\QuickstartOrders\QuickstartOrderResource;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Contracts\View\View;
use Livewire\Attributes\Locked;
use SurfaceRelay\Laravel\Binding\RandomBindingIdGenerator;
use SurfaceRelay\Laravel\Enums\ContextRequirement;
use SurfaceRelay\Laravel\Livewire\Attributes\ExposeAction;
use SurfaceRelay\Laravel\Livewire\Binding\LivewireBindingProducer;
use SurfaceRelay\Laravel\Livewire\Exposure\LivewireActionExposureReader;
use SurfaceRelay\Laravel\Livewire\Identity\MethodLivewireComponentIdentityResolver;
use SurfaceRelay\Laravel\Registry\InMemoryActionRegistry;

/**
 * Quickstart step 2: the explicitly exposed page method plus the server-issued
 * browser descriptor. The descriptor is public discovery metadata — never an
 * authorization capability; every dispatch re-checks actor, tenant and record
 * server-side.
 */
final class ListQuickstartOrders extends ListRecords
{
    protected static string $resource = QuickstartOrderResource::class;

    #[Locked]
    public string $inspectionStatus = 'idle';

    #[Locked]
    public ?array $inspected = null;

    /** Server-issued descriptor document; Locked because the browser must not mutate it. */
    #[Locked]
    public ?array $surfacerelayDescriptor = null;

    #[ExposeAction('quickstart.orders.inspect', 1)]
    public function inspectOrder(int $order_id): void
    {
        $outcome = app(InspectOrder::class)->dispatch($this, ['order_id' => $order_id]);
        $this->inspectionStatus = $outcome->completed ? 'ok' : 'denied';
        $this->inspected = $outcome->completed ? $outcome->state->output : null;
    }

    public function render(): View
    {
        $this->issueBrowserDescriptor();

        return parent::render();
    }

    private function issueBrowserDescriptor(): void
    {
        if ($this->surfacerelayDescriptor !== null) {
            return;
        }

        $definition = InspectOrder::definition();
        $registry = new InMemoryActionRegistry();
        $registry->register($definition);

        $bindings = (new LivewireBindingProducer(
            new LivewireActionExposureReader($registry),
            new MethodLivewireComponentIdentityResolver(),
            new RandomBindingIdGenerator(),
        ))->forComponent($this);

        $binding = $bindings[0] ?? null;
        if ($binding === null) {
            return;
        }

        $this->surfacerelayDescriptor = [
            'definition' => [
                'id' => $definition->id,
                'version' => $definition->version,
                'title' => $definition->title,
                'description' => $definition->description,
                'inputSchema' => $definition->inputSchema,
                'outputSchema' => $definition->outputSchema,
                'scope' => $definition->scope->value,
                'effect' => $definition->effect->value,
                'risk' => $definition->risk->value,
                'idempotency' => $definition->idempotency->value,
                'outputSensitivity' => $definition->outputSensitivity->value,
                'outputContentTrust' => $definition->outputContentTrust->value,
                'contextRequirements' => array_map(
                    static fn (ContextRequirement $requirement): string => $requirement->value,
                    $definition->contextRequirements,
                ),
            ],
            'binding' => $binding->toArray(),
        ];
    }
}
```

## 3. Wire the browser and register the provider

The provider installs the application Gate and exposes the browser module on
panel pages. The module registers nothing without a server-issued descriptor
and a supported WebMCP surface.

### `app/Providers/QuickstartProvider.php`

<!-- quickstart:app/Providers/QuickstartProvider.php -->
```php
<?php

declare(strict_types=1);

namespace App\Providers;

use App\Models\User;
use Filament\Support\Facades\FilamentView;
use Filament\View\PanelsRenderHook;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

/**
 * Quickstep provider: explicit invocation authorization plus the page wiring
 * (one import map to the published runtime bytes and the registration module).
 * The module self-guards: it registers nothing on surfaces without
 * document.modelContext or pages without a server-issued descriptor.
 */
final class QuickstartProvider extends ServiceProvider
{
    public function boot(): void
    {
        Gate::define('view-quickstart-order', static function (User $actor, string $tenant, int $orderId): bool {
            return $tenant === \App\Support\FixedTenantResolver::TENANT
                && DB::table('quickstart_orders')
                    ->where('id', $orderId)
                    ->where('tenant_id', $tenant)
                    ->exists();
        });

        FilamentView::registerRenderHook(
            PanelsRenderHook::BODY_END,
            static function (): string {
                return sprintf(
                    <<<'HTML'
                    <script type="importmap">{"imports":{"@surfacerelay/browser-runtime":"%1$s"}}</script>
                    <script type="module" src="%2$s"></script>
                    HTML,
                    asset('js/browser-runtime/index.js'),
                    asset('js/quickstart-register.mjs'),
                );
            },
        );
    }
}
```

### `public/js/quickstart-register.mjs`

<!-- quickstart:public/js/quickstart-register.mjs -->
```js
/**
 * Quickstart step 3 (app-owned browser glue): register the server-issued
 * descriptor on a supported WebMCP surface. Self-guarding — no
 * document.modelContext, no registration. Discovery carries no authority.
 */
import {
  DriverRegistry,
  GlobalLivewireBrowserRuntime,
  LivewireBrowserDriver,
  WebMcpRegistrationLifecycle,
  resolveDocumentModelContext,
} from '@surfacerelay/browser-runtime';

let lease = null;

// Small diagnostic surface for tests and the browser console; never authority.
window.__quickstartRegistration = { registered: false, reason: 'module_loaded' };

function descriptorFromMountedComponents() {
  if (!window.Livewire || typeof window.Livewire.all !== 'function') return null;
  for (const component of window.Livewire.all()) {
    const wire = component?.$wire;
    if (!wire || typeof wire.get !== 'function') continue;
    let descriptor = null;
    try {
      descriptor = wire.get('surfacerelayDescriptor');
    } catch {
      continue;
    }
    if (descriptor && descriptor.definition && descriptor.binding) return descriptor;
  }
  return null;
}

async function register() {
  if (lease) return;
  const descriptor = descriptorFromMountedComponents();
  if (!descriptor) return;
  if (descriptor.definition.id !== descriptor.binding.action?.id
    || descriptor.definition.version !== descriptor.binding.action?.version) {
    window.__quickstartRegistration = { registered: false, reason: 'identity_mismatch' };
    return;
  }
  const modelContext = resolveDocumentModelContext(document);
  if (modelContext === null) {
    window.__quickstartRegistration = { registered: false, reason: 'model_context_unavailable' };
    return; // unsupported surface: fail closed, no tool
  }

  const drivers = new DriverRegistry();
  drivers.register('livewire', new LivewireBrowserDriver(new GlobalLivewireBrowserRuntime()));

  const lifecycle = new WebMcpRegistrationLifecycle(modelContext, drivers, { resultMode: 'envelope' });
  try {
    lease = await lifecycle.register([{ definition: descriptor.definition, binding: descriptor.binding }]);
    window.__quickstartRegistration = { registered: true, reason: null };
  } catch {
    // Registration failed (identity, duplicate tool, surface rejection):
    // report it diagnostically instead of leaving an unhandled rejection.
    lease = null;
    window.__quickstartRegistration = { registered: false, reason: 'registration_threw' };
  }
}

function dispose() {
  try {
    lease?.dispose();
  } catch {
    // never break the host page
  }
  lease = null;
}

window.addEventListener('livewire:navigating', dispose);
window.addEventListener('livewire:navigated', () => {
  dispose();
  void register();
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => void register());
} else {
  void register();
}
```

Add this entry inside the provider array in `bootstrap/providers.php`.
Keep all existing providers.

<!-- quickstart:provider-entry -->
```php
    \App\Providers\QuickstartProvider::class,
```

From the consumer app root, copy the published runtime JavaScript into
the public location referenced by the provider's import map:

<!-- quickstart:runtime-assets -->
```sh
mkdir -p public/js/browser-runtime
cp node_modules/@surfacerelay/browser-runtime/dist/*.js public/js/browser-runtime/
```

## 4. Allow the demo user into the panel

If your application already has a Filament access policy, keep it. For this
disposable example only, replace the class declaration in
`app/Models/User.php` with the following line and add the documented method.
Do not copy this permissive access rule into a real app.

<!-- quickstart:demo-panel-interface -->
```php
class User extends Authenticatable implements \Filament\Models\Contracts\FilamentUser
```

<!-- quickstart:demo-panel-method -->
```php
    public function canAccessPanel(\Filament\Panel $panel): bool
    {
        return true;
    }
```

Run `php artisan migrate` and use `php artisan make:filament-user` to create a
local test login if you do not already have one. For ready-made synthetic
orders, run the Docker walkthrough above.

## 5. Verify

- **Server side, in CI:** the guarded workflow
  ([`t913-quickstart-consumer.yml`](../../.github/workflows/t913-quickstart-consumer.yml))
  installs a fresh Laravel 13 + Filament 5 consumer from the registry, applies
  this document's code, and runs the PHPUnit acceptance (dispatch with audit,
  foreign-order denial, forged-field isolation, descriptor issuance, guest
  denial) plus a Node suite that runs the browser module against the published
  package (registration contract, envelope return, forged-input rejection).
- **In your browser:** open the page in a Chrome 150+ build with the WebMCP
  feature enabled and the tool appears through `document.modelContext`. Quick
  console check on the orders page: `window.__quickstartRegistration` should
  read `{ registered: true, ... }`, and
  `window.Livewire.all().find(c => c.$wire.get('surfacerelayDescriptor'))`
  should return the descriptor component. The repository's own real-Chrome
  proof ([A2-08](../../scripts/acceptance/a2-08-native-chrome/README.md))
  demonstrates the same discovery/invocation path end to end.

## Optional: use the Filament Team selected by your application

For an existing Team-based panel, use Filament's
[tenant membership contract](https://filamentphp.com/docs/5.x/users/tenancy):
the panel uses your `Team` model, and its user implements
`HasTenants::canAccessTenant()` using your real membership rules. Keep the
panel's own access and resource-scoping rules. The demo uses the `web`
guard and stores the Team key as a string in `quickstart_orders.tenant_id`;
adapt both to your app rather than trusting an incoming team parameter.

Add these two files and register the Team provider **after**
`QuickstartProvider`. The resolver checks membership on every invocation;
the order Gate independently checks the same selected Team, membership, and
the order's ownership. The action does not accept a team ID from the caller.

### `app/Support/FilamentTeamTenantResolver.php`

<!-- quickstart:app/Support/FilamentTeamTenantResolver.php -->
```php
<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\Team;
use Filament\Facades\Filament;
use Filament\Models\Contracts\HasTenants;
use Illuminate\Support\Facades\Auth;
use SurfaceRelay\Laravel\Runtime\Context\ResolvedTrustedValue;
use SurfaceRelay\Laravel\Contracts\TenantResolver;
use SurfaceRelay\Laravel\Runtime\Context\ContextProvenance;

final class FilamentTeamTenantResolver implements TenantResolver
{
    public function resolve(): ?ResolvedTrustedValue
    {
        $actor = Auth::guard('web')->user();
        $team = Filament::getTenant();

        if (! $actor instanceof HasTenants || ! $team instanceof Team
            || $team->getKey() === null || ! $actor->canAccessTenant($team)) {
            return null;
        }

        $key = (string) $team->getKey();

        return new ResolvedTrustedValue(
            value: $key,
            provenance: new ContextProvenance('quickstart.filament-team'),
            confirmationScopeKey: 'team:' . $key,
        );
    }
}
```

### `app/Providers/QuickstartTeamProvider.php`

<!-- quickstart:app/Providers/QuickstartTeamProvider.php -->
```php
<?php

declare(strict_types=1);

namespace App\Providers;

use App\Models\Team;
use App\Models\User;
use App\Support\FilamentTeamTenantResolver;
use Filament\Facades\Filament;
use Filament\Models\Contracts\HasTenants;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use SurfaceRelay\Laravel\Contracts\TenantResolver;

final class QuickstartTeamProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(TenantResolver::class, FilamentTeamTenantResolver::class);
    }

    public function boot(): void
    {
        Gate::define('view-quickstart-order', static function (User $actor, string $tenant, int $orderId): bool {
            $team = Filament::getTenant();

            return $actor instanceof HasTenants
                && $team instanceof Team
                && $team->getKey() !== null
                && (string) $team->getKey() === $tenant
                && $actor->canAccessTenant($team)
                && DB::table('quickstart_orders')->where('id', $orderId)->where('tenant_id', $tenant)->exists();
        });
    }
}
```

<!-- quickstart:team-provider-entry -->
```php
    \App\Providers\QuickstartTeamProvider::class,
```

### Adapting the example to Liberu’s merchant panel

- Use the tenant-scoped `/app` panel. Put `QuickstartOrderResource` and its page under `app/Filament/App/Resources` with matching namespaces and imports, or register the resource explicitly on that panel. Liberu does not discover the default `app/Filament/Resources` location there. See its [AppPanelProvider](https://github.com/liberusoftware/project-ecommerce-laravel-php-filament/blob/main/app/Providers/Filament/AppPanelProvider.php).
- Keep Filament’s resource tenant scoping enabled. The panel expects a `team()` ownership relation: for these synthetic orders, define it on `QuickstartOrder` as `belongsTo(Team::class, 'tenant_id')`. Match the inverse relation to the panel’s configuration if needed. Use a disposable database and verify that both the table and the action only show the current team’s orders. The action’s Gate does not scope the page’s table.

CI applies this optional variant with the same Markdown installer. It uses
two synthetic teams and orders, supplies the selected tenant through the
Filament manager, and checks both allowed and denied calls without changing
orders. This covers the action boundary; it does not verify your panel routes
or the Liberu application itself.

## The security model you just used

- Caller input is untrusted; the actor, tenant and authorization are resolved
  server-side on every dispatch.
- Exposure (`#[ExposeAction]`) and the browser descriptor are **discovery
  metadata** — neither grants invocation authority.
- Discovery is not authorization: the Gate re-checks the exact order in the
  exact tenant on every call.
- Unknown or unsupported surfaces fail closed: no `document.modelContext`, no
  tool.
- Every dispatch that reaches a normalized outcome (completed or halted)
  is audited server-side exactly once. Dispatches ending in an application
  exception are not audit-finalized — log them in your adapter with the
  correlation id, and treat the outcome as unknown. See the
  [audit boundary](laravel.md#audit-boundary-what-the-finalizer-does-and-does-not-cover).

## After the quickstart

Real consequential actions need more than this read-only path, in this order:
human confirmation with opaque runtime-issued receipts (D-077), server-side
idempotency and replay protection, output sensitivity and redaction, and
tenant resolution from your own membership model. See
[the Laravel consumer guide](laravel.md), [the browser runtime guide](browser-runtime.md),
[the threat model](../THREAT-MODEL.md) and the A2-04…A2-08 acceptance flows in
[`scripts/acceptance/`](../../scripts/acceptance/). Do not expose a write or
destructive action with only this quickstart.

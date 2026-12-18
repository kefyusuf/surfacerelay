<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Filament\Resources\QuickstartOrders\Pages\ListQuickstartOrders;
use App\Models\Team;
use App\Models\User;
use Filament\Facades\Filament;
use Filament\Models\Contracts\HasTenants;
use Filament\Panel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Livewire\Livewire;
use Tests\TestCase;

final class QuickstartTeamTest extends TestCase
{
    use RefreshDatabase;

    private User $member;
    private Team $ownTeam;
    private Team $otherTeam;

    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('teams', static fn (Blueprint $table) => $table->id());
        Schema::create('team_user', static function (Blueprint $table): void {
            $table->unsignedBigInteger('team_id');
            $table->unsignedBigInteger('user_id');
            $table->primary(['team_id', 'user_id']);
        });
        $this->ownTeam = Team::query()->create();
        $this->otherTeam = Team::query()->create();
        $baseUser = User::factory()->create();
        $this->member = QuickstartTeamMember::query()->findOrFail($baseUser->getKey());
        DB::table('team_user')->insert(['team_id' => $this->ownTeam->getKey(), 'user_id' => $this->member->getKey()]);
        DB::table('quickstart_orders')->insert([
            ['id' => 101, 'tenant_id' => (string) $this->ownTeam->getKey(), 'status' => 'paid'],
            ['id' => 202, 'tenant_id' => (string) $this->otherTeam->getKey(), 'status' => 'pending'],
        ]);
        Filament::setCurrentPanel(Filament::getPanel('admin'));
    }

    protected function tearDown(): void
    {
        Filament::setTenant(null, isQuiet: true);
        parent::tearDown();
    }

    private function orders(): array
    {
        return DB::table('quickstart_orders')->orderBy('id')->get()->map(static fn ($row) => (array) $row)->all();
    }

    public function test_member_reads_own_team_order_without_mutating_orders(): void
    {
        $before = $this->orders();
        Filament::setTenant($this->ownTeam, isQuiet: true);
        $page = Livewire::actingAs($this->member)->test(ListQuickstartOrders::class)->call('inspectOrder', 101);
        self::assertSame('ok', $page->instance()->inspectionStatus);
        self::assertSame(['orderId' => 101, 'status' => 'paid'], $page->instance()->inspected);
        self::assertSame($before, $this->orders());
    }

    public function test_foreign_order_and_nonmember_context_are_denied(): void
    {
        $before = $this->orders();
        Filament::setTenant($this->ownTeam, isQuiet: true);
        $page = Livewire::actingAs($this->member)->test(ListQuickstartOrders::class)->call('inspectOrder', 202);
        self::assertSame('denied', $page->instance()->inspectionStatus);
        self::assertNull($page->instance()->inspected);

        Filament::setTenant($this->otherTeam, isQuiet: true);
        $page = Livewire::actingAs($this->member)->test(ListQuickstartOrders::class)->call('inspectOrder', 202);
        self::assertSame('denied', $page->instance()->inspectionStatus);
        self::assertNull($page->instance()->inspected);
        self::assertSame($before, $this->orders());
    }
}

final class QuickstartTeamMember extends User implements HasTenants
{
    protected $table = 'users';

    public function getTenants(Panel $panel): array
    {
        $teamIds = DB::table('team_user')->where('user_id', $this->getKey())->pluck('team_id');
        return Team::query()->whereKey($teamIds->all())->get()->all();
    }

    public function canAccessTenant(Model $tenant): bool
    {
        return $tenant instanceof Team && DB::table('team_user')
            ->where('user_id', $this->getKey())
            ->where('team_id', $tenant->getKey())
            ->exists();
    }
}

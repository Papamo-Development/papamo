#include <amxmodx>
#include <hamsandwich>
#include <papamovgui2>

new spree[33], grenades[33], enabledCvar, ffaCvar;
new bool:wasEnabled, bool:wasFfa;

public plugin_init() {
    register_plugin("Papamo kill sprees", "1.0", "Your platform");
    papamovgui2_init();
    enabledCvar = register_cvar("papamo_sprees_enabled", "1");
    ffaCvar = register_cvar("papamo_sprees_ffa", "0");
    wasEnabled = true;
    register_event("DeathMsg", "on_death", "a");
    register_event("HLTV", "on_round", "a", "1=0", "2=0");
    RegisterHam(Ham_Spawn, "player", "on_spawn", 1);
    set_task(1.0, "refresh_cards", _, _, _, "b");
}
public client_putinserver(id) { clear_spree(id); }
public client_disconnected(id) { spree[id] = 0; grenades[id] = 0; }
stock clear_spree(id) {
    spree[id] = 0; grenades[id] = 0;
    // Also advance the animation epoch when the client is not available yet.
    papamovgui2_reset(id);
}
public on_spawn(id) { if (is_user_alive(id)) clear_spree(id); }
public on_round() {
    if (get_pcvar_num(ffaCvar)) return;
    for (new id = 1; id <= 32; id++) if (is_user_connected(id)) clear_spree(id);
}
stock sync_mode() {
    new bool:enabled = bool:get_pcvar_num(enabledCvar), bool:ffa = bool:get_pcvar_num(ffaCvar);
    if (enabled != wasEnabled || ffa != wasFfa) {
        for (new id = 1; id <= 32; id++) if (is_user_connected(id)) clear_spree(id);
        wasEnabled = enabled; wasFfa = ffa;
    }
}
public on_death() {
    sync_mode();
    new killer = read_data(1), victim = read_data(2);
    if (victim >= 1 && victim <= 32) clear_spree(victim);
    if (!wasEnabled || killer < 1 || killer > 32 || killer == victim
        || !is_user_connected(killer) || !is_user_alive(killer)
        || victim < 1 || victim > 32 || !is_user_connected(victim)) return;
    // Ignore teamkills in team mode; FFA intentionally permits same-team kills.
    if (!wasFfa && (get_user_team(killer) < 1 || get_user_team(killer) > 2
        || get_user_team(killer) == get_user_team(victim))) return;
    new maximum = wasFfa ? 16 : 5;
    if (spree[killer] < maximum) {
        new weapon[24]; read_data(4, weapon, charsmax(weapon));
        if (equal(weapon, "grenade")) grenades[killer] |= (1 << spree[killer]);
        spree[killer]++;
    }
    send_cards(killer);
}
stock send_cards(id) {
    if (!papamovgui2_available(id)) return;
    // No automatic ace: five kills do not prove a five-opponent round.
    papamovgui2_kill_cards(id, spree[id], get_user_team(id) == 2,
        wasFfa, 0, grenades[id], 3);
}
public refresh_cards() {
    sync_mode();
    if (!wasEnabled) return;
    for (new id = 1; id <= 32; id++) {
        if (is_user_connected(id) && is_user_alive(id)) send_cards(id);
    }
}

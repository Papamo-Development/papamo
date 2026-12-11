#if defined _papamovgui2_included
    #endinput
#endif
#define _papamovgui2_included
#include <amxmodx>

// PAPAMOVGUI2 v1, CS 1.6 only. Call init from plugin_init. No extra AMXX
// module is required. Clients must opt in; stock clients receive no new messages.
new puguiMessage, puguiUserid[33], Float:puguiHandshake[33], puguiEpoch[33];
enum PapamoProgressStyle { PapamoProgressClassic, PapamoProgressWinter };
new bool:puguiProgress, puguiProgressVersion[33], puguiProgressUser[33], Float:puguiProgressAt[33];
stock papamovgui2_init() {
    if (puguiMessage) return;
    puguiMessage = get_user_msgid("16CVGUI");
    if (!puguiMessage) puguiMessage = pugui_register_message();
    register_clcmd("papamovgui2", "pugui_client_ready");
}
// register_message is a hook API; user messages are registered with RegUserMsg.
#include <fakemeta>
stock pugui_register_message() { return engfunc(EngFunc_RegUserMsg, "16CVGUI", 10); }
public pugui_client_ready(id) {
    new version[4]; read_argv(1, version, charsmax(version));
    if (id >= 1 && id <= 32 && is_user_connected(id) && !is_user_bot(id) && equal(version, "1")) {
        puguiUserid[id] = get_user_userid(id); puguiHandshake[id] = get_gametime();
        if (puguiProgress) pugui_meter_control(id, 1);
    }
    return PLUGIN_HANDLED_MAIN;
}
stock bool:papamovgui2_available(id) {
    return puguiMessage > 0 && id >= 1 && id <= 32 && is_user_connected(id)
        && puguiUserid[id] == get_user_userid(id) && puguiUserid[id] > 0
        && get_gametime() - puguiHandshake[id] < 4.0;
}
/** Queue a cosmetic card snapshot for one opted-in player. Return means queued,
 * not painted. count: 0..5 competitive, 0..16 FFA; ace: 0 or card 1..5.
 * grenadeMask bit 0 is card 1. Refresh before seconds (1..10) expires.
 * This never grants kills, inventory, ranks or asset access.
 */
stock bool:papamovgui2_kill_cards(id, count, bool:ct = false, bool:ffa = false, ace = 0, grenadeMask = 0, seconds = 3) {
    if (!papamovgui2_available(id) || count < 0 || count > (ffa ? 16 : 5)
        || ace < 0 || ace > 5 || ace > count || (ffa && ace)
        || grenadeMask < 0 || grenadeMask > 65535 || (count < 16 && grenadeMask >> count)
        || seconds < 1 || seconds > 10) return false;
    engfunc(EngFunc_MessageBegin, MSG_ONE, puguiMessage, Float:{0.0,0.0,0.0}, id);
    write_byte(1); write_byte(1); write_short(puguiEpoch[id] & 65535);
    write_byte(count); write_byte((ffa ? 1 : 0) | (ct ? 2 : 0)); write_byte(ace);
    write_short(grenadeMask); write_byte(seconds); message_end();
    return true;
}
/** Start a new round/life timeline and clear cards. */
stock bool:papamovgui2_reset(id) {
    if (id < 1 || id > 32) return false;
    puguiEpoch[id] = (puguiEpoch[id] + 1) & 65535;
    return papamovgui2_kill_cards(id, 0);
}

stock papamovgui2_progress_init() {
    if (puguiProgress) return;
    papamovgui2_init();
    puguiProgress = true;
    register_clcmd("papamovgui2_meter", "pugui_meter_ready");
}

public pugui_meter_ready(id) {
    new version[4]; read_argv(1, version, charsmax(version));
    if (read_argc() == 2 && (equal(version, "1") || equal(version, "2")) && papamovgui2_available(id)) {
        puguiProgressVersion[id] = str_to_num(version);
        puguiProgressUser[id] = get_user_userid(id);
        puguiProgressAt[id] = get_gametime();
    }
    return PLUGIN_HANDLED_MAIN;
}

stock bool:papamovgui2_progress_available(id) {
    return papamovgui2_available(id) && puguiProgressUser[id] == get_user_userid(id)
        && get_gametime() - puguiProgressAt[id] < 4.0;
}

stock pugui_meter_control(id, op) {
    engfunc(EngFunc_MessageBegin, MSG_ONE, puguiMessage, Float:{0.0,0.0,0.0}, id);
    write_byte(1); write_byte(2); write_byte(op);
    for (new i = 0; i < 7; i++) write_byte(0);
    message_end();
}

stock bool:papamovgui2_progress(id, percent, segments = 12, red = 145, green = 220, blue = 255, ttlTenths = 4, PapamoProgressStyle:style = PapamoProgressClassic) {
    if (!papamovgui2_progress_available(id) || percent < 0 || percent > 100 || segments < 1 || segments > 24
        || red < 0 || red > 255 || green < 0 || green > 255 || blue < 0 || blue > 255
        || (style != PapamoProgressClassic && style != PapamoProgressWinter) || ttlTenths < 1 || ttlTenths > 20) return false;
    engfunc(EngFunc_MessageBegin, MSG_ONE_UNRELIABLE, puguiMessage, Float:{0.0,0.0,0.0}, id);
    write_byte(1); write_byte(2); write_byte(2); write_byte(percent); write_byte(segments);
    write_byte(red); write_byte(green); write_byte(blue); write_byte(ttlTenths); write_byte(puguiProgressVersion[id] >= 2 ? (_:style) : 0);
    message_end();
    return true;
}

stock bool:papamovgui2_progress_clear(id) {
    if (!papamovgui2_progress_available(id)) return false;
    pugui_meter_control(id, 0);
    return true;
}
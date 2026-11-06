#if defined _papamovgui2_included
    #endinput
#endif
#define _papamovgui2_included
#include <amxmodx>

// PAPAMOVGUI2 v1, CS 1.6 only. Call init from plugin_init. No extra AMXX
// module is required. Clients must opt in; stock clients receive no new messages.
new puguiMessage, puguiUserid[33], Float:puguiHandshake[33], puguiEpoch[33];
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
    }
    return PLUGIN_HANDLED;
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
    message_begin(MSG_ONE, puguiMessage, _, id);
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

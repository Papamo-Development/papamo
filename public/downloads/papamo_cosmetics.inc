#if defined _papamo_cosmetics_included
    #endinput
#endif
#define _papamo_cosmetics_included
#include <amxmodx>
#include <fakemeta>

// Existing verified native recipe protocol. This is a presentation selector,
// not an asset loader: the launcher must already stage an authorized recipe.
new pcosMessage, pcosUserid[33], Float:pcosHandshake[33];
stock papamo_cosmetics_init() {
    if (pcosMessage) return;
    pcosMessage = get_user_msgid("16CSticker");
    if (!pcosMessage) pcosMessage = engfunc(EngFunc_RegUserMsg, "16CSticker", -1);
    register_clcmd("16competitive_stickers", "pcos_client_ready");
}
public pcos_client_ready(id) {
    if (id >= 1 && id <= 32 && is_user_connected(id) && !is_user_bot(id)) {
        pcosUserid[id] = get_user_userid(id); pcosHandshake[id] = get_gametime();
    }
    // Other plugins may also consume this capability command.
    return PLUGIN_CONTINUE;
}
stock bool:papamo_cosmetics_available(id) {
    return pcosMessage > 0 && id >= 1 && id <= 32 && is_user_connected(id)
        && pcosUserid[id] > 0 && pcosUserid[id] == get_user_userid(id)
        && get_gametime() - pcosHandshake[id] < 4.0;
}
/** Select a staged, authorized 32-character lowercase hexadecimal recipe ID.
 * Refresh every 250ms while held; native selection expires after 750ms.
 * An empty ID clears selection. Unknown recipes retain the stock viewmodel.
 * Do not also run a second plugin that writes this selector for the same player.
 */
stock bool:papamo_cosmetics_select(id, const recipe[]) {
    if (!papamo_cosmetics_available(id)) return false;
    new length = strlen(recipe);
    if (length && length != 32) return false;
    for (new i; i < length; i++)
        if (!((recipe[i] >= '0' && recipe[i] <= '9') || (recipe[i] >= 'a' && recipe[i] <= 'f'))) return false;
    message_begin(MSG_ONE, pcosMessage, _, id); write_string(recipe); message_end();
    return true;
}

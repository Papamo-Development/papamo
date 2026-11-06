#if defined _papamovgui2_scoreboard_included
    #endinput
#endif
#define _papamovgui2_scoreboard_included
#include <amxmodx>
#include <fakemeta>

// Viewer-scoped, atomic native tables. All calls target ONE connected viewer.
// Call init once, then begin -> columns/players/stats/etc -> commit.
// Handshakes indicate presentation capability only, never trusted identity.
enum PapamoBoardScope { PapamoBoardPublic, PapamoBoardSelf, PapamoBoardTeam };
new pboardMessage, pboardUserid[33], Float:pboardHandshake[33];
new pboardRevision[33], bool:pboardActive[33], pboardMask[33], pboardWidths[33][8];

stock papamovgui2_board_init() {
    if (pboardMessage) return;
    pboardMessage = get_user_msgid("16CBoard");
    if (!pboardMessage) pboardMessage = engfunc(EngFunc_RegUserMsg, "16CBoard", -1);
    register_clcmd("papamovgui2_board", "pboard_ready");
}
public pboard_ready(id) {
    new version[4]; read_argv(1, version, charsmax(version));
    if (id >= 1 && id <= 32 && is_user_connected(id) && !is_user_bot(id) && equal(version, "1")) {
        new userid = get_user_userid(id);
        if (pboardUserid[id] != userid) pboardActive[id] = false;
        pboardUserid[id] = userid; pboardHandshake[id] = get_gametime();
    }
    return PLUGIN_HANDLED;
}
stock bool:papamovgui2_board_available(id) {
    return pboardMessage > 0 && id >= 1 && id <= 32 && is_user_connected(id)
        && pboardUserid[id] > 0 && pboardUserid[id] == get_user_userid(id)
        && get_gametime() - pboardHandshake[id] < 4.0;
}
stock bool:pboard_fail(id) {
    if (id >= 1 && id <= 32) pboardActive[id] = false;
    return false;
}
stock bool:pboard_start(id, operation) {
    if (!papamovgui2_board_available(id) || !pboardActive[id]) return false;
    message_begin(MSG_ONE, pboardMessage, _, id);
    write_byte(1); write_byte(operation); write_short(pboardRevision[id]);
    return true;
}
stock bool:pboard_text_valid(const text[], bytes, characters) {
    new length = strlen(text), count;
    if (length > bytes) return false;
    for (new i; i < length; i++) {
        new ch = text[i] & 255;
        if (ch < 32 || ch == 127) return false;
        if ((ch & 192) != 128) count++;
    }
    return count <= characters;
}
/** Start a FULL replacement snapshot. Old committed data stays visible until commit. */
stock bool:papamovgui2_board_begin(id, revision) {
    if (!papamovgui2_board_available(id) || revision < 0 || revision > 65535) return pboard_fail(id);
    pboardRevision[id] = revision; pboardActive[id] = true; pboardMask[id] = 0;
    for (new i; i < 8; i++) pboardWidths[id][i] = 0;
    if (!pboard_start(id, 0)) return pboard_fail(id);
    write_byte(1); message_end(); return true;
}
stock bool:papamovgui2_board_title(id, const title[]) {
    if (!title[0] || !pboard_text_valid(title, 128, 64)) return pboard_fail(id);
    if (!pboard_start(id, 10)) return false;
    write_string(title); message_end(); return true;
}
/** Six RGBA rows: background, border, text, accent, CT, T. Bundled fonts only. */
stock bool:papamovgui2_board_style(id, const colors[6][4], rowHeight = 24, fontSize = 15, bool:bold = false) {
    if (rowHeight < 18 || rowHeight > 32 || fontSize < 12 || fontSize > 20) return pboard_fail(id);
    for (new i; i < 6; i++) for (new j; j < 4; j++)
        if (colors[i][j] < 0 || colors[i][j] > 255) return pboard_fail(id);
    if (!pboard_start(id, 1)) return false;
    write_byte(rowHeight); write_byte(fontSize); write_byte(bold);
    for (new i; i < 6; i++) for (new j; j < 4; j++) write_byte(colors[i][j]);
    message_end(); return true;
}
/** Columns 0..7 must be contiguous; each width 40..220, total <=750. */
stock bool:papamovgui2_board_column(id, column, const label[], width = 100, bool:right = true) {
    if (column < 0 || column > 7 || width < 40 || width > 220
        || !label[0] || !pboard_text_valid(label, 96, 24)) return pboard_fail(id);
    if (!pboard_start(id, 2)) return false;
    write_byte(column); write_short(width); write_byte(right); write_string(label); message_end();
    pboardMask[id] |= (1 << column); pboardWidths[id][column] = width; return true;
}
/** GoldSrc team IDs: 1=T, 2=CT. */
stock bool:papamovgui2_board_team(id, team, score, const label[] = "") {
    if ((team != 1 && team != 2) || score < 0 || score > 65535
        || !pboard_text_valid(label, 96, 32)) return pboard_fail(id);
    if (!pboard_start(id, 3)) return false;
    write_byte(team); write_short(score); write_string(label); message_end(); return true;
}
stock bool:papamovgui2_board_player(id, player, team, bool:alive, const name[]) {
    if (player < 1 || player > 32 || team < 0 || team > 3 || !name[0]
        || !pboard_text_valid(name, 96, 32)) return pboard_fail(id);
    if (!pboard_start(id, 4)) return false;
    write_byte(player); write_byte(team); write_byte(alive); write_string(name); message_end(); return true;
}
/** Scope filtering happens BEFORE dispatch. Disallowed values become empty cells.
 * Team scope uses current GoldSrc T/CT membership; spectators never receive it.
 * For custom teams or permissions, apply your own authorization and send only
 * permitted values with Public. Never broadcast secrets for client-side hiding.
 */
stock bool:pboard_scope_allowed(id, player, PapamoBoardScope:scope) {
    if (scope == PapamoBoardPublic) return true;
    if (id < 1 || id > 32 || player < 1 || player > 32
        || !is_user_connected(id) || !is_user_connected(player)) return false;
    if (scope == PapamoBoardSelf) return id == player;
    if (scope != PapamoBoardTeam) return false;
    new team = get_user_team(player);
    return (team == 1 || team == 2) && team == get_user_team(id);
}
stock bool:papamovgui2_board_stat(id, player, column, const value[], PapamoBoardScope:scope = PapamoBoardPublic) {
    if (player < 1 || player > 32 || column < 0 || column > 7
        || scope < PapamoBoardPublic || scope > PapamoBoardTeam
        || !pboard_text_valid(value, 96, 32)) return pboard_fail(id);
    if (!pboard_start(id, 6)) return false;
    write_byte(player); write_byte(column);
    if (pboard_scope_allowed(id, player, scope)) write_string(value); else write_string("");
    message_end(); return true;
}
stock bool:papamovgui2_board_footer(id, const text[]) {
    if (!pboard_text_valid(text, 160, 96)) return pboard_fail(id);
    if (!pboard_start(id, 7)) return false;
    write_string(text); message_end(); return true;
}
/** TTL is absolute, 1..10 seconds. Rendered on Tab. Refresh before expiry.
 * True means queued, NOT acknowledged/painted. Max 10 commits/sec/client.
 */
stock bool:papamovgui2_board_commit(id, seconds = 3) {
    if (id < 1 || id > 32 || seconds < 1 || seconds > 10) return pboard_fail(id);
    new mask = pboardMask[id], total;
    if (!mask || (mask & (mask + 1))) return pboard_fail(id);
    for (new i; i < 8; i++) total += pboardWidths[id][i];
    if (total > 750) return pboard_fail(id);
    if (!pboard_start(id, 8)) return false;
    write_byte(seconds); write_byte(0); message_end(); pboardActive[id] = false; return true;
}
stock bool:papamovgui2_board_reset(id) {
    if (!papamovgui2_board_available(id)) return false;
    message_begin(MSG_ONE, pboardMessage, _, id);
    write_byte(1); write_byte(9); write_short(0); message_end(); pboardActive[id] = false; return true;
}

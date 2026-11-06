#include <amxmodx>
#include <papamovgui2_scoreboard>
new revision[33];

public plugin_init() {
    register_plugin("PAPAMOVGUI2 scoreboard example", "1.0", "Your platform");
    papamovgui2_board_init();
    set_task(1.0, "refresh_boards", _, _, _, "b");
}
public refresh_boards() {
    for (new viewer = 1; viewer <= 32; viewer++) {
        if (!papamovgui2_board_available(viewer)) continue;
        revision[viewer] = (revision[viewer] + 1) & 65535;
        if (!papamovgui2_board_begin(viewer, revision[viewer])) continue;
        papamovgui2_board_title(viewer, "Example server");
        papamovgui2_board_column(viewer, 0, "Kills", 100);
        papamovgui2_board_column(viewer, 1, "Deaths", 100);
        papamovgui2_board_column(viewer, 2, "Ping", 100);
        for (new player = 1; player <= 32; player++) {
            if (!is_user_connected(player)) continue;
            new name[32], value[16], ping, loss;
            get_user_name(player, name, charsmax(name));
            papamovgui2_board_player(viewer, player, get_user_team(player), bool:is_user_alive(player), name);
            num_to_str(get_user_frags(player), value, charsmax(value));
            papamovgui2_board_stat(viewer, player, 0, value);
            num_to_str(get_user_deaths(player), value, charsmax(value));
            papamovgui2_board_stat(viewer, player, 1, value);
            get_user_ping(player, ping, loss); num_to_str(ping, value, charsmax(value));
            papamovgui2_board_stat(viewer, player, 2, value);
        }
        papamovgui2_board_footer(viewer, "Example native scoreboard");
        papamovgui2_board_commit(viewer, 3);
    }
}

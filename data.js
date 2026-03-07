const lightBehaviors = [
    {
        id: 'perm-r',
        description: 'Luce permanentemente rossa',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06a_r.jpg',
        aspects: ['R']
    },
    {
        id: 'perm-g',
        description: 'Luce permanentemente gialla',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06b_g.jpg',
        aspects: ['Y']
    },
    {
        id: 'perm-v',
        description: 'Luce permanentemente verde',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06c_v.jpg',
        aspects: ['G']
    },
    {
        id: 'norm-g-can-r',
        description: 'Luce normalmente gialla che può assumere la colorazione rossa',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06k_g-r.jpg',
        aspects: ['Y', 'R']
    },
    {
        id: 'norm-g-can-v',
        description: 'Luce normalmente gialla che può assumere la colorazione verde',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06j_g-v.jpg',
        aspects: ['Y', 'G']
    },
    {
        id: 'norm-r-can-g',
        description: 'Luce normalmente rossa che può assumere la colorazione gialla',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06h_r-g.jpg',
        aspects: ['R', 'Y']
    },
    {
        id: 'norm-r-can-v',
        description: 'Luce normalmente rossa che può assumere la colorazione verde',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06i_r-v.jpg',
        aspects: ['R', 'G']
    },
    {
        id: 'norm-v-can-r',
        description: 'Luce normalmente verde che può assumere la colorazione rossa',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06l_v-r.jpg',
        aspects: ['G', 'R']
    },
    {
        id: 'norm-v-can-g',
        description: 'Luce normalmente verde che può assumere la colorazione gialla',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06m_v-g.jpg',
        aspects: ['G', 'Y']
    },
    {
        id: 'norm-r-can-g-v',
        description: 'Luce normalmente rossa che può assumere la colorazione gialla o verde',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06r_r-g-v.jpg',
        aspects: ['R', 'Y', 'G']
    },
    {
        id: 'norm-g-can-r-v',
        description: 'Luce normalmente gialla che può assumere la colorazione rossa o verde',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06s_g-r-v.jpg',
        aspects: ['Y', 'R', 'G']
    },
    {
        id: 'norm-v-can-r-g',
        description: 'Luce normalmente verde che può assumere la colorazione gialla o rossa',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06t_v-r-g.jpg',
        aspects: ['G', 'R', 'Y']
    },
    {
        id: 'norm-g-can-off',
        description: 'Luce normalmente gialla che può essere spenta',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06p_g-sp.jpg',
        aspects: ['Y', 'OFF']
    },
    {
        id: 'norm-off-can-g',
        description: 'Luce normalmente spenta che può assumere la colorazione gialla',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06n_sp-g.jpg',
        aspects: ['OFF', 'Y']
    },
    {
        id: 'norm-v-can-off',
        description: 'Luce normalmente verde che può essere spenta',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06q_v-sp.jpg',
        aspects: ['G', 'OFF']
    },
    {
        id: 'norm-off-can-v',
        description: 'Luce normalmente spenta che può assumere la colorazione verde',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06o_sp-v.jpg',
        aspects: ['OFF', 'G']
    },
    {
        id: 'norm-g-can-v-off',
        description: 'Luce normalmente gialla che può assumere la colorazione verde o essere spenta',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06v_g-v-sp.jpg',
        aspects: ['Y', 'G', 'OFF']
    },
    {
        id: 'norm-off-can-g-v',
        description: 'Luce normalmente spenta che può assumere la colorazione gialla o verde',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06u_sp-g-v.jpg',
        aspects: ['OFF', 'Y', 'G']
    },
    {
        id: 'norm-v-can-g-off',
        description: 'Luce normalmente verde che può assumere la colorazione gialla o essere spenta',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/psis/ISD_All04/ISD_All4_06w_v-g-sp.jpg',
        aspects: ['G', 'Y', 'OFF']
    }
];

const complementarySymbols = [
    {
        id: 'pallino',
        description: 'Aggiunge Y-Y (sopra) o R-Y-Y (sotto)',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/simb/S_pallino.gif',
        above: { adds: ['Y-Y'] },
        below: { adds: ['R-Y-Y'] }
    },
    {
        id: 'vdrit',
        description: 'Aggiunge R-G (sotto)',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/simb/S_vdrit.gif',
        above: null,
        below: { adds: ['R-G'] }
    },
    {
        id: 'vrov',
        description: 'Aggiunge Y (sopra) o R-Y (sotto)',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/simb/S_vrov.gif',
        above: { adds: ['Y'] },
        below: { adds: ['R-Y'] }
    },
    {
        id: 'x',
        description: 'Aggiunge (Y) (sopra) o R-(Y) (sotto)',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/simb/S_x.gif',
        above: { adds: ['(Y)'] },
        below: { adds: ['R-(Y)'] }
    },
    {
        id: 'linea_gvfisso',
        description: 'Aggiunge Y-G (sopra) o R-Y-G (sotto)',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/simb/S_linea_gvfisso.gif',
        above: { adds: ['Y-G'] },
        below: { adds: ['R-Y-G'] }
    },
    {
        id: 'Z',
        description: 'Aggiunge (Y)-(G) (sopra) o R-(Y)-(G) (sotto)',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/simb/S_Z.gif',
        above: { adds: ['(Y)-(G)'] },
        below: { adds: ['R-(Y)-(G)'] }
    },
    {
        id: 'freccia',
        description: 'Aggiunge (Y)~(G) (sopra) o R-(Y)~(G) (sotto)',
        imageUrl: 'https://www.segnalifs.it/sfi/it/ac/images/simb/S_freccia.gif',
        above: { adds: ['(Y-G)'] },
        below: { adds: ['R-(Y-G)'] }
    }
];

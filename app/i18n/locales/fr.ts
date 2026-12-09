/** French: translated from en.ts. Same keys, same {placeholders}. */
import type { Dict } from './en';

const fr: Dict = {
  meta: {
    title: 'S☉Lucky : des jeux de loterie sur Solana',
    description:
      'Fais tourner la roulette chaque minute, choisis un numéro à la loterie quotidienne ou horaire, ou traque le numéro caché. Aux loteries, le gagnant remporte 80 % de la cagnotte ; la roulette paie des cotes fixes depuis la banque de la maison et fait grossir un jackpot. Chaque ticket, chaque mise, chaque cagnotte et chaque tirage vivent sur Solana et peuvent être vérifiés par n’importe qui.',
    ogImageAlt: 'S☉Lucky, des jeux de loterie sur Solana',
  },

  nav: {
    play: 'Jouer',
    skip: 'Aller au contenu',
    collapse: 'Réduire le menu',
    expand: 'Développer le menu',
  },

  lang: {
    label: 'Langue',
  },

  music: {
    label: 'Lecteur de musique',
    play: 'Lire',
    pause: 'Pause',
    next: 'Piste suivante',
    previous: 'Piste précédente',
    volume: 'Volume',
    seek: 'Position dans la piste',
    credit: 'Musique de {artist}, {license}',
  },
  settings: {
    label: 'Réglages',
    theme: 'Thème',
    light: 'Clair',
    dark: 'Sombre',
    mode: 'Mode',
    themes: {
      classic: 'Classique',
      neon: 'Néon',
      jade: 'Jade',
      sakura: 'Sakura',
      aurora: 'Aurore',
      chinese: 'Chinois',
      vegas: 'Vegas',
      pirate: 'Pirate',
      bitcoin: 'Bitcoin',
    },
    sound: 'Son',
    back: 'Retour',
  },

  update: {
    title: 'Une nouvelle version est prête',
    hint: 'Recharge pour l’avoir tout de suite. Elle se charge aussi d’elle-même au prochain changement de page.',
    reload: 'Recharger',
  },

  install: {
    label: 'Installer l’appli',
    ios: 'Pour installer S☉Lucky, ouvre le menu Partager de ton navigateur et choisis Sur l’écran d’accueil.',
  },

  push: {
    on: 'Me prévenir quand une manche de ce jeu est gagnée',
    off: 'Couper les notifications de ce jeu',
    enabled: 'Notifications activées',
    enabledHint: '{game} : tu recevras une notification chaque fois qu’une manche est gagnée.',
    disabled: 'Notifications désactivées',
    blocked:
      'Les notifications sont bloquées pour ce site. Autorise-les dans les réglages de ton navigateur, puis réessaie.',
    failed: 'Impossible de modifier les notifications. Réessaie.',
    lottery: 'Manche {round} : le {drawn} a été tiré. Le ticket le plus proche, le {winning}, gagne {prize} jetons.',
    guess: 'Manche {round} : le numéro était le {winning}. La proposition qui l’a trouvé gagne {prize} jetons.',
    tablesSignIn: 'Connecte-toi d’abord avec ton portefeuille, pour que nous sachions quelles tables sont les tiennes.',
    turn: 'À toi de jouer.',
    start: 'Ta table commence : la première main est en cours de distribution.',
    won: 'La table est terminée : tu as gagné {prize} jetons.',
    tablesOn: 'Me prévenir pour mes tables et mes parties',
    tablesOff: 'Couper les notifications de mes tables et parties',
    tablesEnabledHint:
      'Nous te préviendrons quand c’est à toi de jouer, quand ta table commence, quand tu gagnes et quand quelqu’un t’invite ou te défie.',
    invite: '{name} t’invite à sa table.',
    challenge: '{name} te défie dans une partie.',
  },

  header: {
    beta: 'Bêta',
    getSol: 'Obtenir du SOL',
    faucetTip: 'Ouvre le faucet Solana avec ton adresse et ◎{amount} déjà remplis',
  },

  network: {
    label: 'Réseau',
    test: 'Testnet',
    main: 'Mainnet',
    testHere: 'Solana {cluster} : les jetons coûtent du SOL de test sans valeur réelle',
    mainHere: 'Solana Mainnet : les jetons coûtent du vrai SOL',
    goTest: 'Joue avec du SOL de test gratuit',
    goMain: 'Joue avec du vrai SOL sur Solana Mainnet',
    soon: 'Bientôt',
  },

  faucet: {
    request: 'Demande du SOL de test sur le faucet',
    requestHint: 'Ton adresse et ◎{amount} sont déjà remplis : passe la vérification, puis appuie sur Confirm Airdrop.',
    airdropped: 'Airdrop de ◎1 reçu',
    airdroppedHint: 'Le SOL de test est arrivé sur {cluster}. Tu peux maintenant acheter des tickets.',
    failed: 'Échec de l’airdrop',
    slow: 'L’airdrop a été accepté, mais le solde n’est pas encore à jour. Actualise dans un instant.',
  },

  footer: {
    license: 'Licence MIT',
    program: 'Programme {address} sur {cluster}.',
    age: 'Réservé aux 18 ans et plus. Joue pour le plaisir, et seulement là où les loteries sont légales.',
    legal: 'Légal',
    languages: 'Langues',
    source: 'Code source',
    builtOn: 'Construit sur {solana}',
    madeBy: 'Conçu par {nexow}',
  },

  home: {
    lead: 'Une roulette qui tourne chaque minute, un tirage chaque jour, un tirage chaque heure, et un numéro caché à débusquer. Aux loteries, le gagnant remporte 80 % de la cagnotte, et le reste est reporté sur la manche suivante ; la roulette paie des cotes fixes depuis la banque de la maison et fait grossir un jackpot. Chaque jeton, chaque ticket et chaque tirage vivent sur Solana, où n’importe qui peut les vérifier.',
    playNow: 'Jouer maintenant',
    howItWorks: 'Comment ça marche',

    how: {
      tag: 'Comment ça marche',
    },

    fairness: {
      tag: 'Équité',
      title: 'Ne nous crois pas sur parole. Vérifie.',
      description:
        'S☉Lucky est un programme Solana, pas un serveur qui détient ton argent. Ces règles sont appliquées par son code.',
      rules: {
        locked: {
          title: 'La cagnotte est verrouillée dans le programme',
          description:
            'Les jetons misés vont dans la cagnotte de la manche, comptés dans le compte propre de la manche. Le programme ne verse jamais que leur part aux gagnants (80 % dans les loteries), prélève la commission de la maison, et met le reste dans la manche suivante du jeu. À la roulette, la banque de la maison prend les mises et paie à chaque mise gagnante sa cote, et 1 % de chaque mise va au jackpot. Personne ne peut retirer de jetons d’une cagnotte.',
        },
        draw: {
          title: 'Un tirage que personne ne peut prédire',
          description:
            'Chaque achat est mélangé à l’entropie de la manche. À la fin d’une manche, celle-ci fixe un slot quelques secondes dans le futur ; le hash de ce slot, inconnu de tous jusque-là, désigne le numéro auquel les tickets sont comparés.',
        },
        anyone: {
          title: 'Tout le monde peut s’en charger',
          description:
            'Clôturer, tirer et payer sont des opérations ouvertes à tous. Si l’opérateur disparaissait demain, n’importe quel joueur pourrait encore terminer chaque manche.',
        },
        browser: {
          title: 'Vérifiable dans ton navigateur',
          description:
            'Chaque page de manche recalcule le tirage à partir des données publiques : l’entropie, le hash du slot, le numéro tiré et le ticket le plus proche. Mêmes entrées, même gagnant.',
        },
        limits: {
          title: 'Des limites strictes pour la maison',
          description:
            'Le programme verse toujours au gagnant 80 % de la cagnotte d’une loterie, paie à chaque mise gagnante de la roulette sa cote, et plafonne la commission à 20 %. Les changements de prix et de commission ne s’appliquent qu’aux manches ouvertes ensuite, et un acheteur ne paie jamais plus que le prix qui lui a été affiché.',
        },
        guessDraw: {
          title: 'Une vérification que personne ne peut prédire',
          description:
            'Chaque proposition est mélangée à l’entropie de la manche. Sceller les nouvelles propositions fixe un slot quelques secondes dans le futur ; le hash de ce slot, inconnu de tous jusque-là, décide si l’une d’elles a trouvé le numéro.',
        },
        guessBrowser: {
          title: 'Vérifiable dans ton navigateur',
          description:
            'Chaque page de manche recalcule, à partir des données publiques, la vérification qui y a mis fin : l’entropie, le hash du slot et la proposition qui a trouvé le numéro. Mêmes entrées, même gagnant.',
        },
        open: {
          title: 'Open source',
          description:
            'Le programme, l’appli et les scripts de l’opérateur sont publics, avec des tests pour chaque règle.',
        },
      },
    },

    faq: {
      tag: 'FAQ',
      title: 'Questions',
      description: 'Encore un doute ? Le programme, l’appli et les scripts de l’opérateur sont open source.',
      readCode: 'Lire le code',
      items: {
        what: {
          q: 'Qu’est-ce que S☉Lucky ?',
          a: 'S☉Lucky, ce sont quatre jeux de loterie sur Solana, créés par Nexow, Inc. : une roulette, une loterie quotidienne, une loterie horaire et Devine le numéro. Chaque ticket, chaque mise, chaque cagnotte et chaque tirage est un compte d’un programme Solana open source, que n’importe qui peut vérifier. Dans les loteries et Devine le numéro, le gagnant remporte 80 % de la cagnotte ; la commission de la maison est prélevée sur le reste, et le solde est reporté sur la manche suivante du jeu. À la roulette, tu joues contre la maison : sa banque paie à chaque mise gagnante des cotes fixes, moins un petit avantage, et une part de chaque mise fait grossir un jackpot.',
        },
        roulette: {
          q: 'Comment fonctionne la roulette ?',
          a: 'Une nouvelle manche s’ouvre chaque minute (UTC), sur une roue portant les numéros de 0 à 99 dans l’ordre, où le 99 est voisin du 0. Tu joues contre la maison : mise ce que tu veux sur un numéro, une section ou une couleur. Quelques secondes après la fin de la minute, la bille s’arrête sur un numéro au hasard, et chaque mise qui le couvre gagne son montant multiplié par 100 divisé par le nombre de numéros que la mise couvre, moins l’avantage de la maison de 2 % : 98 fois la mise sur un numéro seul. La banque de la maison paie les gains, et elle n’accepte jamais de mises qu’elle ne pourrait pas payer. 1 % de chaque mise alimente le jackpot : un tour qui paie un gain a une chance sur 1 440 de le décrocher, et ses mises gagnantes se partagent alors 90 % du jackpot, au prorata de leurs gains. Une heure après la fin de la manche, son compte est fermé.',
        },
        guess: {
          q: 'Comment fonctionne Devine le numéro ?',
          a: 'Tout se passe comme si chaque manche cachait un numéro de 0 à {max} que personne ne connaît, pas même l’opérateur. Chaque proposition est un ticket sur un numéro pas encore essayé dans la manche. Toutes les quelques secondes, les nouvelles propositions sont scellées puis vérifiées avec le hash d’un slot que personne ne pouvait connaître à l’avance. Si l’une d’elles tombe juste, son propriétaire remporte 80 % de la cagnotte et une nouvelle manche commence aussitôt ; sinon, ces numéros sont écartés et la manche continue, sans échéance.',
        },
        real: {
          q: 'Est-ce de l’argent réel ?',
          a: 'Oui. Ce site tourne sur Solana Mainnet : les jetons s’achètent en vrai SOL et se revendent contre du vrai SOL. Pour essayer d’abord les jeux avec du SOL de test gratuit, choisis le réseau de test dans le menu des réglages. Ne joue qu’avec de l’argent que tu peux te permettre de perdre, et seulement là où les loteries en ligne sont légales pour toi.',
          test: 'Non. Ce site tourne sur Solana {cluster}, où le SOL est de l’argent de test gratuit, obtenu sur le faucet et sans valeur : tu peux donc découvrir les jeux sans rien dépenser. Les mêmes jeux tournent avec du vrai SOL sur Solana Mainnet : choisis-le dans le menu des réglages.',
        },
        price: {
          q: 'Combien coûte un ticket ?',
          a: 'Le prix de chaque jeu est fixé on-chain en jetons et affiché sur sa page Jouer ; à la roulette, c’est la mise minimale, et tu choisis tes mises au-dessus. Tu achètes des jetons en SOL à la caisse : 100 jetons valent un dollar américain au prix SOL/USD de Pyth, et les plus gros coffres ajoutent des jetons bonus, qui se jouent à la roulette et dans les loteries mais ne peuvent pas être vendus. Revendre des jetons coûte 10 %. La caisse paie le loyer des comptes qu’ouvrent les jeux ; ton premier achat paie le loyer du compte qui contient tes jetons.',
        },
        odds: {
          q: 'Comment mes chances sont-elles calculées ?',
          a: 'Dans les loteries, le ticket le plus proche du numéro tiré gagne : ta chance est donc la part de la plage de numéros plus proche de tes numéros que de ceux de n’importe qui d’autre. Un numéro éloigné des autres tickets en couvre une plus grande part. À la roulette, la bille s’arrête sur l’un des 100 numéros, tous aussi probables : une mise qui couvre n numéros gagne n fois sur 100, et paie sa mise multipliée par 100 divisé par n, moins l’avantage de la maison. Dans Devine le numéro, chaque vérification trouve le numéro avec une probabilité égale aux nouvelles propositions divisées par les numéros pas encore essayés.',
        },
        draw: {
          q: 'Et si personne ne tire la manche ?',
          a: 'Un petit bot (le crank) clôture, tire et paie chaque manche de loterie dans les secondes qui suivent sa fin, et vérifie les nouvelles propositions toutes les quelques secondes. N’importe qui peut faire de même depuis la page Jouer. Si le slot fixé devient un jour trop ancien pour être lu (environ trois minutes), la manche peut être clôturée à nouveau pour en fixer un nouveau ; le programme ne le permet qu’une fois qu’il est prouvé que l’ancien slot est hors d’atteinte.',
        },
        country: {
          q: 'Pourquoi affichez-vous mon pays ?',
          a: 'S☉Lucky a toujours affiché un drapeau à côté de chaque ticket : le drapeau 🏴‍☠️ Pirate tant que tu n’as pas choisi de pays, dans ton profil ou avant d’acheter. Il est enregistré on-chain avec ton ticket.',
        },
        validator: {
          q: 'Un validateur peut-il fausser le tirage ?',
          a: 'Les joueurs, non : le hash gagnant n’existe pas encore à la clôture des ventes. Le validateur qui produit le slot fixé pourrait l’influencer, en choisissant ce qui entre dans ce bloc ou en le sautant. Le tirage n’utilise pas encore d’oracle d’aléa vérifiable ; le README sur GitHub explique ces limites.',
        },
      },
    },

    live: {
      drawIn: 'Tirage dans',
      noDeadline: 'Sans échéance',
    },

    split: {
      title: 'de chaque cagnotte va au gagnant',
      rouletteTitle: 'de chaque mise revient en gains, en moyenne',
      lead: 'Le programme les crédite en jetons au propriétaire du ticket gagnant quand la manche est réglée. La commission de la maison est prélevée sur les {rest} restants, et le solde est reporté sur la manche suivante du jeu.',
      rouletteLead:
        'Chaque mise paie sa cote juste, 100 divisé par le nombre de numéros qu’elle couvre, moins l’avantage de la maison de {rest}, depuis la banque de la maison, dès que la manche est tirée. En plus, 1 % de chaque mise alimente le jackpot.',
      back: 'Rendu',
      edge: 'Avantage de la maison',
      winner: 'Gagnant',
      fee: 'Commission',
      carry: 'Manche suivante',
    },

    winners: {
      tag: 'Gagnants',
      title: 'Chaque gagnant, on-chain',
      description:
        'Les dernières manches réglées de ce jeu, lues dans les comptes du programme. Chacune renvoie à la page de sa manche, où le résultat peut être recalculé.',
      paid: 'Versé aux gagnants',
      rounds: 'Manches réglées',
      empty: 'Aucune manche n’a encore été réglée.',
      drawn: 'Tiré : {number}',
      found: 'Numéro trouvé',
    },
  },

  /**
   * Each game's own page: the roulette's at /info, the others at /info/daily,
   * /info/hourly and /info/guess. The header's game tabs switch between them.
   */
  landing: {
    /** Each game's own page's title. */
    title: '{game} sur Solana',
    daily: {
      kicker: 'Loterie quotidienne · un tirage par jour',
      title: 'Choisis un numéro.',
      titleEnd: 'Gagne à minuit.',
      lead: 'Une manche par jour, de 00:00 à 24:00 UTC. Choisis n’importe quel numéro de 0 à {max} : juste après minuit, un numéro est tiré au hasard, et le ticket le plus proche remporte 80 % de la cagnotte. La commission de la maison est prélevée sur le reste, et le solde est reporté sur le lendemain.',
      how: {
        title: 'Quatre étapes, un tirage par jour',
        description:
          'Les manches suivent le calendrier UTC : une nouvelle manche s’ouvre à 00:00 UTC et est tirée juste après le minuit suivant.',
      },
      steps: {
        wallet: {
          title: 'Connecte un portefeuille',
          description:
            'Solflare, Phantom, Backpack ou n’importe quel portefeuille compatible avec le Wallet Standard. Pas de compte, pas d’e-mail.',
          when: 'À tout moment',
        },
        number: {
          title: 'Choisis ton numéro',
          description:
            'N’importe quel numéro de 0 à {max}. Chaque numéro ne peut être détenu que par un seul ticket par jour, alors fais vite.',
          when: 'Jusqu’à minuit UTC',
        },
        pot: {
          title: 'Regarde la cagnotte grossir',
          description:
            'Chaque ticket ajoute son prix à la cagnotte, détenue par le compte propre de la manche sur Solana. Personne d’autre ne peut la déplacer.',
          when: 'Toute la journée',
        },
        win: {
          title: 'Gagne à minuit UTC',
          description:
            'Un numéro est tiré au hasard, et le ticket le plus proche remporte 80 % de la cagnotte. La commission de la maison est prélevée sur le reste, et le solde est reporté sur le lendemain.',
          when: 'Juste après minuit UTC',
        },
      },
      cta: {
        kicker: 'Tiré chaque jour après minuit UTC',
        title: 'La cagnotte du jour t’attend',
        description: 'Choisis un numéro que personne n’a encore pris. Bonne chance !',
      },
    },
    hourly: {
      kicker: 'Loterie horaire · 24 tirages par jour',
      title: 'Choisis un numéro.',
      titleEnd: 'Gagne à l’heure pile.',
      lead: 'Une nouvelle manche chaque heure, à l’heure pile (UTC). Choisis n’importe quel numéro de 0 à {max} : juste après la fin de l’heure, un numéro est tiré au hasard, et le ticket le plus proche remporte 80 % de la cagnotte. La commission de la maison est prélevée sur le reste, et le solde est reporté sur l’heure suivante.',
      how: {
        title: 'Quatre étapes, un tirage par heure',
        description:
          'Les manches suivent l’horloge UTC : une nouvelle manche s’ouvre au début de chaque heure et est tirée juste après sa fin.',
      },
      steps: {
        wallet: {
          title: 'Connecte un portefeuille',
          description:
            'Solflare, Phantom, Backpack ou n’importe quel portefeuille compatible avec le Wallet Standard. Pas de compte, pas d’e-mail.',
          when: 'À tout moment',
        },
        number: {
          title: 'Choisis ton numéro',
          description:
            'N’importe quel numéro de 0 à {max}. Chaque numéro ne peut être détenu que par un seul ticket par heure, alors fais vite.',
          when: 'Jusqu’à la fin de l’heure',
        },
        pot: {
          title: 'Regarde la cagnotte grossir',
          description:
            'Chaque ticket ajoute son prix à la cagnotte, détenue par le compte propre de la manche sur Solana. Personne d’autre ne peut la déplacer.',
          when: 'Toute l’heure',
        },
        win: {
          title: 'Gagne à l’heure pile',
          description:
            'Un numéro est tiré au hasard, et le ticket le plus proche remporte 80 % de la cagnotte. La commission de la maison est prélevée sur le reste, et le solde est reporté sur l’heure suivante.',
          when: 'Juste après la fin de l’heure',
        },
      },
      cta: {
        kicker: 'Tiré chaque heure, à l’heure pile',
        title: 'La cagnotte de cette heure t’attend',
        description: 'Choisis un numéro que personne n’a encore pris cette heure-ci. Bonne chance !',
      },
    },
    guess: {
      kicker: 'Devine le numéro · sans échéance',
      title: 'Trouve le numéro.',
      titleEnd: 'Avant tout le monde.',
      lead: 'Chaque manche se joue comme si elle cachait un numéro de 0 à {max}, inconnu de tous, opérateur compris. Chaque proposition est un ticket sur un numéro que personne n’a encore essayé dans la manche. Toutes les quelques secondes, les nouvelles propositions sont vérifiées : celle qui trouve le numéro remporte 80 % de la cagnotte, et une nouvelle manche commence aussitôt.',
      how: {
        title: 'Quatre étapes, sans échéance',
        description:
          'Une manche dure jusqu’à ce qu’une proposition trouve son numéro. La manche suivante s’ouvre alors, avec un nouveau numéro à trouver.',
      },
      steps: {
        wallet: {
          title: 'Connecte un portefeuille',
          description:
            'Solflare, Phantom, Backpack ou n’importe quel portefeuille compatible avec le Wallet Standard. Pas de compte, pas d’e-mail.',
          when: 'À tout moment',
        },
        guess: {
          title: 'Fais une proposition',
          description:
            'N’importe quel numéro de 0 à {max} que personne n’a encore essayé dans la manche. Chaque proposition est un ticket, et son prix va dans la cagnotte.',
          when: 'À tout moment',
        },
        check: {
          title: 'Vérifiée en quelques secondes',
          description:
            'Toutes les quelques secondes, les nouvelles propositions sont scellées puis vérifiées avec le hash d’un slot que personne ne pouvait connaître à l’avance. Une proposition ratée retire son numéro de la manche.',
          when: 'Toutes les quelques secondes',
        },
        win: {
          title: 'Trouve-le le premier',
          description:
            'La proposition qui trouve le numéro remporte 80 % de la cagnotte. La commission de la maison est prélevée sur le reste, le solde est reporté, et une nouvelle manche commence aussitôt.',
          when: 'Dès qu’il est trouvé',
        },
      },
      cta: {
        kicker: 'Vérifié toutes les quelques secondes',
        title: 'Le numéro court toujours',
        description: 'Essaie un numéro que personne n’a encore essayé. Bonne chance !',
      },
    },
    roulette: {
      kicker: 'Roulette · un tour chaque minute',
      title: 'Choisis un numéro.',
      titleEnd: 'Gagne chaque minute.',
      lead: 'Une nouvelle manche chaque minute (UTC), sur une roue portant les numéros de 0 à 99. Mise contre la maison sur des numéros, des sections ou des couleurs : quelques secondes après la fin de la minute, la bille s’arrête sur un numéro au hasard, et la banque de la maison paie à chaque mise qui le couvre sa cote, jusqu’à 98 fois la mise sur un numéro seul. 1 % de chaque mise fait grossir un jackpot qu’un tour gagnant peut décrocher.',
      how: {
        title: 'Quatre étapes, un tour par minute',
        description:
          'Les manches suivent l’horloge UTC : une nouvelle manche s’ouvre au début de chaque minute et est tirée quelques secondes après sa fin.',
      },
      steps: {
        wallet: {
          title: 'Connecte un portefeuille',
          description:
            'Solflare, Phantom, Backpack ou n’importe quel portefeuille compatible avec le Wallet Standard. Pas de compte, pas d’e-mail.',
          when: 'À tout moment',
        },
        number: {
          title: 'Choisis tes numéros',
          description:
            'Choisis un jeton et touche des numéros, des sections ou des couleurs de la roue, de 0 à 99. Le tapis indique ce que paie chaque mise.',
          when: 'Jusqu’à la fin de la minute',
        },
        pot: {
          title: 'Le jackpot grossit',
          description:
            'La banque de la maison prend chaque mise et réserve ce qu’elle pourrait payer. 1 % de chaque mise alimente le jackpot.',
          when: 'Toute la minute',
        },
        win: {
          title: 'Gagne quand la roue s’arrête',
          description:
            'La bille s’arrête sur un numéro au hasard, et chaque mise qui le couvre reçoit sa cote. Un tour qui paie un gain a 1 chance sur 1 440 de décrocher le jackpot : ses mises gagnantes s’en partagent 90 %.',
          when: 'Quelques secondes après la minute',
        },
      },
      cta: {
        kicker: 'Elle tourne chaque minute',
        title: 'La roue va bientôt tourner à nouveau',
        description: 'Place tes mises avant la fin de la minute. Bonne chance !',
      },
    },
  },

  /** The dial on each game's page. */
  dial: {
    draw: 'Tirage',
    pot: 'Cagnotte du jour',
    potHour: 'Cagnotte de cette heure',
    toDraw: 'avant le tirage · {day}',
    potMinute: 'Cagnotte de cette minute',
    tickets: '{n} ticket aujourd’hui | {n} tickets aujourd’hui',
    ticketsHour: '{n} ticket cette heure-ci | {n} tickets cette heure-ci',
    ticketsMinute: '{n} ticket cette minute-ci | {n} tickets cette minute-ci',
    guesses: '{n} proposition dans cette manche | {n} propositions dans cette manche',
  },

  /** Short labels over the numbers in the panels. */
  stat: {
    tickets: 'Tickets',
    bets: 'Mises',
    players: 'Joueurs',
    countries: 'Pays',
    ticket: 'Ticket',
    yourTickets: 'Tes tickets',
    yourBets: 'Tes mises',
    winChance: 'Chance de gain',
    chance: 'Chance',
    todaysPot: 'Cagnotte',
    waiting: 'En attente',
    numbersLeft: 'Numéros restants',
    winners: 'Gagnants',
    averagePot: 'Cagnotte moyenne',
    biggestPot: 'Plus grosse cagnotte',
  },

  countdown: {
    h: 'h',
    m: 'm',
    s: 's',
    left: 'Temps restant : {time}',
  },

  play: {
    description:
      'Choisis un numéro à la loterie quotidienne ou horaire, ou traque le numéro caché, et regarde la cagnotte grossir en direct sur Solana.',
    testMoney: 'Tu joues sur Solana {cluster} : les jetons coûtent du SOL de test sans valeur réelle.',
    localFunds: 'Fais pointer ton portefeuille vers {url}, puis approvisionne-le avec : {command}',
    phantomFunds:
      'Dans Phantom : Settings → Developer Settings → active Testnet Mode → sélectionne {cluster}. Obtiens ensuite du SOL de test gratuit sur le faucet.',
    openFaucet: 'Ouvrir le faucet',
    retry: 'Réessayer',
    rpcError: 'Impossible de joindre l’endpoint RPC de Solana ({reason})',
    fundHow: 'Obtenir des SOL de test',
  },

  /** The middle panel of the play page, where a number is picked and bought. */
  pick: {
    kicker: 'Choisis un',
    title: 'Numéro',
    win: 'Gagne',
    taken: 'Déjà pris dans cette manche',
    range: 'De 0 à {max}, un ticket par numéro',
    pad: 'Pavé numérique',
    reset: 'Réinitialiser',
    delete: 'Effacer le dernier chiffre',
    dip: 'Au hasard',
    searchCountry: 'Rechercher un pays',
    notSetUp: 'Ce jeu n’est pas encore configuré sur ce réseau.',
    paused: 'Les ventes de tickets sont en pause.',
    buy: 'Acheter le {number} pour {price}',
    takenToday: 'Le {number} est pris',
    outOfRange: 'Numéro hors limites',
    loading: 'Chargement de la manche…',
    unavailable: 'Manche indisponible',
    closing: 'Cette manche se termine',
    over: 'Cette manche est finie',
    full: 'Cette manche est complète',
    keys: 'Touches 0–9 pour saisir, ⌫ pour effacer, Entrée pour acheter.',
    best: 'Meilleure place',
    bestHint: 'Choisit le numéro libre qui couvre la plus grande part du tirage en ce moment',
    share: 'Chance de gain avec le {number}',
    wins: 'Gagne si le tirage tombe entre {lo} et {hi}. Les tickets achetés plus tard tout près la réduisent.',
    yourPick: 'Votre numéro',
    line: 'Touchez ou glissez le long de la ligne pour choisir un numéro',
  },

  batch: {
    one: 'Un numéro',
    many: 'Plusieurs numéros',
    from: 'De',
    to: 'À',
    count: 'Combien',
    upTo: 'Jusqu’à {n}',
    random: 'Au hasard',
    spread: 'Répartis',
    randomHint: 'Des numéros libres choisis au hasard dans la plage.',
    spreadHint:
      'Des numéros libres espacés régulièrement sur toute la plage. Le ticket le plus proche gagne, donc les espacer couvre une plus grande partie de la ligne.',
    onlyFree: 'Seulement {n} numéro libre dans cette plage | Seulement {n} numéros libres dans cette plage',
    again: 'Choisir à nouveau',
    whole: 'Toute la plage',
    picked: '{n} numéro choisi | {n} numéros choisis',
    share: 'Chance de gain avec ceux-ci',
    shareHint: 'Leur part de la ligne en ce moment. Les tickets achetés plus tard tout près la réduisent.',
    chance: 'Chance que l’un d’eux soit le numéro',
    none: 'Aucun numéro libre à acheter',
    buy: 'Acheter {n} ticket pour {price} | Acheter {n} tickets pour {price}',
    viaWallet:
      '{n} transaction, avec une seule approbation dans ton portefeuille. | {n} transactions, avec une seule approbation dans ton portefeuille.',
    buying: 'Achat de {n} ticket | Achat de {n} tickets',
    bought: '{n} ticket acheté | {n} tickets achetés',
    boughtSome: 'Tu as acheté {n} des {count} tickets : quelqu’un a pris les autres numéros avant toi',
  },

  /** The left panel of the play page: today's pot and tickets. */
  pot: {
    title: 'SOLPOT',
    carried: 'Dont {carry} reportés de la manche précédente',
    split: '80 % au gagnant · {fee} de commission de la maison · le reste à la manche suivante',
    inPlay: 'Numéros en jeu',
    empty: 'Aucun ticket pour l’instant',
    beFirst: 'Sois la première personne à choisir un numéro dans cette manche.',
    search: 'Chercher un numéro, un portefeuille ou un pays',
    clearSearch: 'Effacer la recherche',
    noMatch: 'Rien en jeu ne correspond à « {query} »',
  },

  /** The four games, as the play page's switcher and the landing page name them. */
  games: {
    tag: 'Jeux',
    title: 'Quatre façons de jouer',
    description:
      'Des numéros de 0 à {max} dans les loteries et Devine le numéro, et de 0 à 99 sur la roue de la roulette. Dans les loteries et Devine le numéro, le gagnant remporte 80 % de la cagnotte ; la commission de la maison est prélevée sur le reste, et le solde est reporté sur la manche suivante. La roulette paie des cotes fixes depuis la banque de la maison et fait grossir un jackpot.',
    /** On a game's page, over the cards of the three others. */
    others: 'Trois autres façons de jouer',
    discover: 'Découvrir',
    lottery: { short: 'Loterie' },
    poker: {
      name: 'Poker',
      short: 'Poker',
      description:
        'Des tables de tournoi de Texas Hold’em sur Solana : ouvres-en une avec ton buy-in, tes blindes et tes prix, ou prends place à une table. Les gagnants sont payés en jetons.',
    },
    blackjack: {
      name: 'Blackjack',
      short: 'Blackjack',
      description:
        'Le blackjack en direct entre deux camps de 1 à 3 joueurs : ouvre une table ou prends un siège pour son entrée en jetons, et le camp qui gagne ses mains remporte le pot. Tout le monde peut regarder.',
    },
    baccarat: {
      name: 'Baccara',
      short: 'Baccara',
      description:
        'Le baccara à des tables en direct de 1 à 4 sièges par camp : paie l’entrée d’une table en jetons pour t’asseoir avec le Joueur ou la Banque, un slot que personne ne peut connaître distribue les cartes, et le camp gagnant se partage le pot. Tout le monde peut regarder.',
    },
    queens: {
      name: 'Queens',
      short: 'Queens',
      description:
        'Les échecs avec une armée distribuée, un joueur contre un autre : un roi, une à trois dames et un joker chacun, à la pendule. Le gagnant remporte les deux mises.',
    },
    roulette: {
      name: 'Roulette',
      short: 'Roulette',
      description:
        'Un tour chaque minute sur une roue de 100 numéros. Mise contre la maison : un numéro seul paie 98 fois la mise, et 1 % de chaque mise fait grossir un jackpot.',
    },
    daily: {
      name: 'Loterie quotidienne',
      short: 'Quotidienne',
      description: 'Un tirage chaque jour après minuit UTC. Le ticket le plus proche du numéro tiré gagne.',
    },
    hourly: {
      name: 'Loterie horaire',
      short: 'Horaire',
      description: 'Un tirage chaque heure, à l’heure pile (UTC). Le ticket le plus proche du numéro tiré gagne.',
    },
    guess: {
      name: 'Devine le numéro',
      short: 'Devine',
      description:
        'Sans échéance. Les nouvelles propositions sont vérifiées toutes les quelques secondes jusqu’à ce que l’une d’elles trouve le numéro de la manche ; une nouvelle manche commence alors.',
    },
  },

  /** Guess the number: the checks and their results. */
  guess: {
    noDeadline: 'Jusqu’à ce que quelqu’un le trouve',
    odds: 'Chaque vérification trouve le numéro avec une probabilité égale aux nouvelles propositions divisées par les {n} numéros pas encore essayés.',
    bought: 'La proposition {number} est enregistrée. Elle sera vérifiée dans quelques secondes.',
    sealing: 'Scellement des dernières propositions de la manche {day}',
    checkNow: 'Vérifier maintenant',
    checkHint:
      'Un bot vérifie les nouvelles propositions toutes les quelques secondes. N’importe qui peut lancer la vérification ; cela coûte des frais de réseau.',
    missed: 'Ce n’est pas le numéro : {numbers}',
    left: 'Le numéro fait partie des {n} numéros pas encore essayés.',
    foundByYou: 'Tu l’as trouvé ! Le numéro était le {number}',
    foundByOther: 'Un autre joueur a trouvé le numéro',
    nextRound: 'Une nouvelle manche avec un nouveau numéro est en vente.',
    perGuess: 'Chaque essai : 1 sur {n} à la prochaine vérification',
  },

  /** The roulette's casino table on its play page: the wheel, the felt, your chips, the jackpot and the house's bank. */
  roulette: {
    placeBets: 'Faites vos jeux',
    noMoreBets: 'Rien ne va plus',
    lastBets: 'Dernières mises',
    spinning: 'La roue tourne…',
    landed: 'La bille s’est arrêtée sur le {number}',
    /** Under the wheel when you won the last spin: the crank (or anyone) pays the winners. */
    paid: 'Ajouté à tes jetons.',
    paying: 'Ajouté à tes jetons quand la manche est réglée.',
    /** Under the wheel after a spin you had no bets on, and on the round's page. */
    paidOut: 'La maison a versé {amount} aux mises gagnantes.',
    nobody: 'Aucune mise n’a gagné ce tour-ci.',
    /** Under the wheel, after a spin you had bets on and did not win. */
    lost: 'Pas cette fois.',
    table: 'Table de roulette, numéros de 0 à {max}',
    /** A number or an outside bet on the felt, read out: its odds, then what you placed and what it wins you. */
    number: '{number}, paie {odds}',
    area: '{label}, paie {odds}',
    selected: '{stake} à miser',
    yourWin: 'te rapporte {amount}',
    /** Over the felt: what a single number pays. */
    straight: 'Un numéro paie',
    tapHint: 'Choisissez un jeton, puis touchez le tapis.',
    hint: 'Choisis un jeton, puis touche des numéros, une section ou une couleur : chaque touche mise le jeton une fois sur tous les numéros couverts. Si la bille s’arrête sur l’un d’eux, la maison paie la mise multipliée par 100 divisé par le nombre de numéros couverts, moins son avantage de {edge}.',
    /** The dock: the chips about to be placed, the most they can win, and the fine print. */
    slip: '{amount} à miser',
    upTo: 'Gagne jusqu’à',
    fine: 'Une mise paie sa cote juste moins l’avantage de la maison de {edge}, et {jackpot} de la mise alimente le jackpot. Les jetons bonus gagnent des jetons bonus.',
    /** Hovering a bet on the felt: what the chip in hand would win there. */
    preview: 'Avec {stake} ici, tu gagnes {amount}',
    place: 'Miser {price}',
    minimum: 'Mise minimale : {price}',
    tooMany: 'Trop de montants différents : utilise moins de tailles de jeton',
    placing: 'Mise de {amount} à la roulette en cours',
    placed: 'Mise placée : {amount}.',
    clear: 'Effacer',
    undo: 'Annuler',
    repeat: 'Rejouer la dernière mise',
    double: 'Doubler',
    neighbours: 'Voisins',
    neighboursHint:
      'Voisins : chaque numéro touché met aussi un jeton sur ses deux voisins de chaque côté de la roue, cinq jetons en tout.',
    chips: 'Jeton',
    chip: 'Jeton de {amount}',
    custom: 'Autre montant (jetons)',
    customShort: 'Montant',
    noBets: 'Aucune mise pour cette minute. Sois la première personne à miser.',
    connect: 'Connecte un portefeuille pour jouer. Tes mises s’affichent ici.',
    yourNone: 'Tes mises de cette manche s’affichent ici, numéro par numéro.',
    /** In your bets: what a number wins you if the ball stops on it. */
    wins: 'Gagne',
    numbers: '{n} numéro | {n} numéros',
    outside: 'Mises extérieures',
    red: 'Rouge',
    black: 'Noir',
    green: 'Vert',
    even: 'Pair',
    odd: 'Impair',
    /** The numbers the ball stopped on, spin after spin, under the wheel; the ones that came up most, and how many did not. */
    recent: 'Derniers tours',
    hot: 'Chauds',
    cold: '{n} numéros pas sortis au dernier tour | {n} numéros pas sortis lors des {spins} derniers tours',
    /** On the roulette's share card (`bun run og`). */
    everyMinute: 'Chaque minute',
    /** The past spins in numbers, beside the table (Spins.vue). */
    stats: {
      title: 'Les tours en chiffres',
      from: 'Sur le dernier tour | Sur les {n} derniers tours',
      empty: 'Les chiffres s’affichent ici une fois que la bille s’est arrêtée quelques fois.',
      hot: 'Là où elle s’est le plus arrêtée',
      hotNone: 'Aucun numéro n’est encore sorti deux fois.',
      biggest: 'Plus gros gain',
      at: '{round}, numéro {number}',
      fair: 'Chaque tour est tiré à part : les précédents ne changent rien au suivant.',
    },
    /** The jackpot: 1% of every bet feeds it, and a winning spin can hit it. */
    room: {
      title: 'Salle',
      classic: 'Classique',
      vegas: 'Las Vegas',
      macau: 'Macao',
      velvet: 'Velvet Club',
    },
    jackpot: {
      title: 'Jackpot',
      rules:
        '{feed} de chaque mise l’alimente. Un tour qui paie un gain a 1 chance sur {odds} de le décrocher : les mises gagnantes de ce tour s’en partagent {share}, au prorata de leurs gains, et le reste y demeure.',
      odds: '1 chance sur {odds} à chaque tour gagnant de verser {prize}',
      won: 'Dont {amount} du jackpot',
      hit: 'Jackpot ! Les mises gagnantes se sont partagé {amount}.',
    },
    /** The house's bank, which takes the bets and pays the wins. */
    bank: {
      title: 'Banque de la maison',
      rules:
        'La maison paie chaque mise gagnante depuis sa banque, comptée on-chain. Elle ne doit jamais plus d’un dixième de ses jetons à la fois : une mise qui dépasserait ce seuil est refusée.',
      room: 'Peut encore couvrir {amount}',
      closed: 'La banque n’est pas encore ouverte',
      bets: 'Cette minute : {amount} misés',
      short: 'La banque ne peut pas couvrir cette mise : mise moins',
      upTo: 'La banque couvre jusqu’à {amount} sur cette mise',
      none: 'La banque ne peut plus couvrir cette mise cette minute',
      straight: 'Trop gros pour un numéro : la banque ne peut pas le couvrir',
    },
  },

  cards: {
    card: '{rank} de {suit}',
    down: 'Carte face cachée',
    ranks: {
      A: 'As',
      K: 'Roi',
      Q: 'Dame',
      J: 'Valet',
      T: 'Dix',
      '9': 'Neuf',
      '8': 'Huit',
      '7': 'Sept',
      '6': 'Six',
      '5': 'Cinq',
      '4': 'Quatre',
      '3': 'Trois',
      '2': 'Deux',
    },
    suits: { s: 'pique', h: 'cœur', d: 'carreau', c: 'trèfle' },
  },

  poker: {
    table: 'Table de poker, Texas Hold’em',
    house: 'Maison',
    playHouse: 'Jouer contre la maison',
    houseHint:
      'La maison S☉Lucky joue à cette table comme n’importe quel joueur : elle décide d’après ses deux cartes et le tableau, jamais d’après celles des autres.',
    tag: 'Texas Hold’em · tables de tournoi',
    intro:
      'Ouvre une table à tes conditions, ou prends place à une table. Les buy-ins forment le prix, payé en jetons aux gagnants quand la table se termine.',
    you: 'Toi',
    dealer: 'Donneur',
    board: 'Cartes communes',
    pot: 'Pot',
    fold: 'Se coucher',
    check: 'Parole',
    call: 'Suivre {chips}',
    raise: 'Relancer',
    raiseTo: 'Relancer à {chips}',
    betOf: 'Miser {chips}',
    allIn: 'Tapis',
    allInFor: 'Tapis, {chips}',
    min: 'Min',
    halfPot: '½ pot',
    fullPot: 'Pot',
    amount: 'Montant, en jetons',
    sit: 'S’asseoir',
    sitAt: 'S’asseoir au siège {n}',
    empty: 'Siège libre',
    folded: 'Couché',
    away: 'Absent',
    out: 'Éliminé',
    yourTurn: 'À toi de jouer',
    theirTurn: 'À {name} de jouer',
    hand: 'Main {n}',
    blinds: 'Blindes {sb}/{bb}',
    blindsUp: 'Les blindes doublent dans {time}',
    lateEntry: 'Entrée tardive : encore {time}',
    lateClosed: 'Entrée tardive fermée',
    waiting: 'En attente de joueurs : la première main est distribuée dès que deux sont assis.',
    starting: 'Première main dans {n} s',
    nextHand: 'La main suivante arrive…',
    wins: '{name} gagne {chips}',
    winsWith: '{name} gagne {chips} avec {hand}',
    hands: {
      high: 'une carte haute',
      pair: 'une paire',
      twoPair: 'deux paires',
      trips: 'un brelan',
      straight: 'une quinte',
      flush: 'une couleur',
      fullHouse: 'un full',
      quads: 'un carré',
      straightFlush: 'une quinte flush',
    },
    over: 'La table est terminée',
    place: '{n}. {name}',
    paying: 'Les prix sont en route vers les gagnants…',
    back: 'Toutes les tables',
    gone: 'Cette table est fermée, ou n’a jamais été ouverte.',
    loading: 'Lecture de la table…',
    offline: 'Connexion à la table…',
    signIn: 'Connecte-toi pour jouer',
    signInHint: 'Connecte-toi avec ton portefeuille pour que la table sache que ce siège est le tien.',
    leave: 'Partir avec mon buy-in',
    cancel: 'Fermer la table',
    moreChips: 'Acheter plus de jetons',
    rules:
      'Le serveur du site mélange et distribue : aucune carte n’est jamais on-chain. Le compte de la table détient tous les buy-ins et paie les places que le serveur annonce ; une table non réglée un jour après son début rembourse chaque buy-in en entier.',
    connect: 'Connecte un portefeuille pour jouer. Tout le monde peut regarder.',
    notSetUp: 'Le poker n’est pas encore ouvert sur ce réseau.',
    paused: 'Les nouvelles tables et les buy-ins sont en pause.',
    lobby: {
      title: 'Tables',
      empty: 'Pas encore de table. Ouvre la première.',
      open: 'Ouvrir une table',
      players: '{n}/{seats} joueurs',
      buyIn: 'De {min} à {max}',
      buyInOne: '{min}',
      prize: 'Prix : {pot}',
      by: 'par {name}',
      statusOpen: 'Ouverte',
      statusLate: 'Entrée tardive',
      statusPlaying: 'En jeu',
      statusOver: 'Terminée',
    },
    terms: {
      title: 'Ouvrir une table',
      hint: 'Tes conditions sont fixées dès que la table ouvre.',
      seats: 'Sièges',
      minBuy: 'Buy-in minimum (jetons)',
      maxBuy: 'Buy-in maximum (jetons)',
      buyHint: 'Au moins {min}.',
      smallBlind: 'Petite blinde (jetons)',
      smallBlindHint: 'La grosse blinde en vaut le double : {bb} jetons.',
      level: 'Les blindes doublent toutes les (minutes)',
      levelHint: '0 laisse les blindes telles quelles.',
      late: 'Entrée tardive (minutes)',
      lateHint:
        'Après la première main, les joueurs peuvent encore s’asseoir ou acheter plus de jetons pendant ce temps. Ensuite, un joueur sans jetons est éliminé.',
      royalty: 'Ta redevance',
      royaltyHint: '{percent} % des jetons vendus te reviennent quand la table est payée. 30 % au plus.',
      winners: 'Places payées',
      share: 'Place {n} (%)',
      sum: 'Les parts doivent totaliser 100 %, la première place ayant la plus haute.',
      blindTooBig: 'La grosse blinde ne peut pas dépasser le buy-in minimum.',
      split: 'Des jetons vendus : {fee} % pour la maison, {royalty} % pour toi, {prize} % de prix.',
      submit: 'Ouvrir la table',
    },
    buy: {
      title: 'Acheter des jetons',
      amount: 'Buy-in (jetons)',
      range: 'Entre {min} et {max}.',
      split:
        'Les jetons vendus forment le prix : {places}. La maison garde {fee} %, le créateur de la table {royalty} %.',
      placeShare: 'place {n} {percent} %',
      submit: 'Entrer pour {amount}',
      closed: 'Cette table ne vend plus de jetons.',
    },
    chat: {
      title: 'Chat',
      viewers: 'Spectateurs',
      players: 'Joueurs',
      placeholder: 'Dis quelque chose…',
      send: 'Envoyer',
      empty: 'Rien n’a encore été dit.',
      signIn: 'Connecte-toi pour écrire.',
      playersOnly: 'Seuls les joueurs de la table écrivent ici.',
      page: 'Sa page',
      mute: 'Mettre en sourdine',
      unmute: 'Rétablir',
      report: 'Signaler cette ligne',
      reported: 'Signalement envoyé à l’opérateur.',
      reportFailed: 'Le signalement n’a pas pu être envoyé.',
      muted: 'En sourdine',
    },
    history: {
      title: 'Mains jouées',
      empty: 'Aucune main terminée pour l’instant.',
    },
    news: {
      sat: '{name} prend place',
      left: '{name} a quitté la table',
      bust: '{name} est éliminé',
      blinds: 'Les blindes sont maintenant à {sb}/{bb}',
      over: 'La table est terminée',
      paid: '{name} gagne {amount}',
      youPaid: 'Tu as gagné {amount}',
      yourTurn: 'À toi de jouer à la table de poker',
    },
    tx: {
      opening: 'Ouverture d’une table',
      opened: 'Ta table est ouverte',
      buying: 'Achat de jetons',
      bought: 'Jetons achetés',
      leaving: 'Départ de la table',
      left: 'Tu as quitté la table, ton buy-in t’est rendu',
      cancelling: 'Fermeture de la table',
      cancelled: 'Table fermée',
    },
  },

  blackjack: {
    table: 'Table de blackjack',
    tag: 'Tables en direct',
    intro:
      'Des tables que tout le monde peut regarder. Prends un siège libre pour l’entrée de la table, défie un joueur de la salle ou ouvre ta propre table.',
    rules:
      'Le serveur du site mélange et distribue : aucune carte n’est jamais on-chain. Deux camps de 1 à 3 joueurs et pas de croupier, un jeu neuf à chaque main. À tour de rôle, tire une carte ou reste : le camp dont la main est la plus proche de 21 la remporte, dépasser 21 élimine, un blackjack bat tout autre 21 et les mains égales sont rejouées. {s} secondes par coup, après quoi tu restes. Le premier camp à gagner les mains de la table remporte son pot.',
    split:
      '{winners} % du pot vont au camp gagnant, à parts égales, {creator} % à qui a ouvert la table et {house} % à la maison. Une table non payée dans l’heure rend toutes les entrées.',
    you: 'Toi',
    sideA: 'Camp A',
    sideB: 'Camp B',
    versus: '{a} contre {b}',
    hand: 'Main {n}',
    firstTo: 'En {n} mains gagnantes',
    pot: 'Pot {sol}',
    entry: 'Entrée {sol}',
    stood: 'Reste',
    bust: 'Plus de 21',
    empty: 'Siège libre',
    sit: 'S’asseoir',
    sitAt: 'S’asseoir au siège {n} pour {sol}',
    waiting: 'En attente de joueurs : {n} sur {seats}',
    starting: 'Tous les sièges sont pris : distribution…',
    yourTurn: 'À toi de jouer',
    theirTurn: 'À {name} de jouer',
    handWon: '{side} gagne la main',
    push: 'Égalité : la main est rejouée',
    over: '{side} gagne la table',
    paying: 'Paiement des gagnants…',
    paid: '{sol} pour chaque gagnant',
    hit: 'Tirer',
    stand: 'Rester',
    rematch: 'Revanche',
    back: 'Toutes les tables',
    gone: 'Cette table n’existe plus',
    loading: 'Chargement de la table…',
    offline: 'Connexion à la salle…',
    signIn: 'Connecte-toi pour jouer',
    signInHint: 'Signe avec ton portefeuille pour que la table sache que ce siège est le tien. Rien n’est dépensé.',
    connect: 'Connecte un portefeuille pour t’asseoir à une table',
    pickSeat: 'Choisis un siège libre pour jouer',
    watching: 'Tu regardes cette table',
    leave: 'Partir avec mon entrée',
    cancel: 'Fermer la table',
    notSetUp: 'Le blackjack n’est pas encore ouvert sur ce réseau.',
    paused: 'Les jeux sont en pause : aucune table ne peut s’ouvrir ni se remplir pour l’instant',
    lobby: {
      title: 'Tables',
      empty: 'Aucune table ouverte. Ouvre la première.',
      open: 'Ouvrir une table',
      players: '{n}/{seats}',
      by: 'par {name}',
      statusOpen: 'Ouverte',
      statusPlaying: 'En jeu',
      statusOver: 'Terminée',
    },
    floor: {
      title: 'La salle',
      watch: 'La table de {name}',
    },
    people: {
      title: 'Dans la salle',
      empty: 'Personne ne s’est encore connecté ici',
      signIn: 'Connecte-toi pour apparaître ici',
      challenge: 'Défier',
      invite: 'Inviter',
    },
    open: {
      title: 'Ouvrir une table',
      challenge: 'Défier {name}',
      hint: 'Tu prends le premier siège et tu paies l’entrée avec. Jusqu’à la première main, tu peux repartir avec.',
      entry: 'Entrée (jetons)',
      entryHint: 'Au moins {min}. Chaque siège la paie.',
      format: 'Joueurs',
      target: 'Mains à gagner',
      split:
        'Tous les sièges pris, le pot est de {pot} : {each} pour chaque gagnant de ton camp, {other} dans l’autre, {creator} pour toi pour la table et {house} pour la maison.',
      submit: 'Ouvrir et s’asseoir pour {sol}',
    },
    invite: {
      toast: '{name} t’invite à une table : {format}, entrée {sol}',
      join: 'Voir la table',
      sent: 'Invitation envoyée à {name}',
    },
    news: {
      sat: '{name} prend place',
      left: '{name} a quitté la table',
      youWon: 'Tu as gagné {sol}',
      yourTurn: 'À toi de jouer à la table de blackjack',
    },
    tx: {
      opening: 'Ouverture de la table',
      opened: 'Table ouverte, tu es assis',
      joining: 'Prise du siège',
      joined: 'Tu es assis',
      leaving: 'Départ de la table',
      left: 'Tu as quitté la table, ton entrée t’est rendue',
      cancelling: 'Fermeture de la table',
      cancelled: 'Table fermée',
    },
  },

  queens: {
    challenge: 'Défier à Queens',
    challenging: 'Défie {player} : choisis une mise et une cadence. La partie n’attend que cette personne.',
    anyone: 'Jouer contre n’importe qui',
    tag: 'Un contre un',
    board: 'Échiquier de Queens',
    light: 'clair',
    dark: 'sombre',
    squareEmpty: '{square}, vide',
    squarePiece: '{square}, {piece}, camp {side}',
    squareTarget: '{square}, ta pièce peut venir ici',
    pieces: {
      king: 'roi',
      queen: 'dame',
      rook: 'tour',
      bishop: 'fou',
      knight: 'cavalier',
      pawn: 'pion',
    },
    you: 'Toi',
    winner: 'Gagnant',
    notSetUp: 'Queens n’est pas encore ouvert sur ce réseau.',
    paused: 'Les nouvelles parties sont en pause. Les parties en cours vont jusqu’à leur fin.',
    connect: 'Connecte un portefeuille pour jouer. Tout le monde peut regarder.',
    yours: 'Tes parties',
    modes: 'Choisis une mise et une pendule',
    mode: '{amount} · {minutes} min',
    minutes: '{n} min chacun',
    someoneWaits: 'Un joueur attend',
    openOne: 'Ouvrir une partie',
    fee: 'Le gagnant remporte les deux mises moins une commission de la maison de {percent} %. Une nulle rend chaque mise, sans commission.',
    live: 'En cours',
    noLive: 'Aucune partie n’est en cours pour le moment.',
    recent: 'Terminées récemment',
    noRecent: 'Aucune partie ne s’est terminée dans la dernière heure.',
    howTitle: 'Comment ça se joue',
    how: {
      deal: 'Chaque joueur reçoit un roi, une à trois dames et un joker : un cavalier, une tour, un fou, un pion ou rien. Les pièces partent de cases aléatoires des deux rangées de chaque joueur, sans que rien soit attaqué.',
      moves:
        'Les pièces se déplacent comme aux échecs. Il n’y a ni roque, ni prise en passant, ni double pas pour le pion. Un pion qui atteint la dernière rangée devient une dame.',
      first: 'Le joueur qui commence est tiré au sort, et le premier coup d’une partie ne peut pas donner échec.',
      win: 'Tu gagnes par échec et mat, quand la pendule de l’autre joueur tombe, ou quand il abandonne.',
      draw: 'Une partie est nulle par pat, quand aucun des deux joueurs n’a plus de dame, de tour ni de pion, quand les deux joueurs sont d’accord, ou après 600 coups. Une pendule qui tombe face à un joueur sans dame, tour ni pion donne aussi la nulle.',
      clock:
        'Chaque joueur a une, trois ou cinq minutes pour toute la partie. Ta pendule tourne quand c’est ton tour. La première démarre dix secondes après la distribution, et les 0,8 premières secondes de chaque coup ne sont pas comptées.',
      pay: 'Les deux joueurs engagent la même mise. Le gagnant remporte les deux mises moins la commission de la maison. Une nulle rend chaque mise, sans commission.',
      chain:
        'Le programme sur Solana distribue à partir d’un hash de bloc que personne ne connaît quand le second joueur rejoint, vérifie chaque coup et les deux pendules, et paie. Une partie reste on-chain pendant une heure après sa fin.',
    },
    invited: 'Un défi t’attend',
    waiting: 'En attente d’un joueur…',
    dealing: 'Distribution…',
    inPlay: 'Coup {n}',
    drawn: 'Nulle',
    wonBy: '{player} a gagné {amount}',
    reasons: {
      pending: 'Pas terminée',
      checkmate: 'Échec et mat',
      stalemate: 'Pat',
      material: 'Plus personne ne peut mater',
      agreed: 'Nulle par accord',
      time: 'Temps écoulé',
      resigned: 'Abandon',
      moveCap: 'Limite de coups atteinte',
    },
    lobby: 'Toutes les parties',
    view3d: 'Échiquier 3D',
    viewFlat: 'Échiquier à plat',
    gone: 'Il n’y a pas de partie ici. Une partie se ferme une heure après sa fin, et une partie annulée disparaît aussitôt.',
    stakes: '{amount} chacun · {pot} dans la partie',
    startsIn: 'La pendule démarre dans {n} s',
    yourMove: 'À toi de jouer',
    theirMove: 'À l’autre de jouer',
    check: 'Échec',
    sending: 'Envoi de ton coup…',
    styles: {
      label: 'Pièces et plateau',
      pieces: 'Pièces',
      board: 'Plateau',
      marble: 'Marbre',
      casino: 'Casino',
      simple: 'Simple',
      wood: 'Bois',
      felt: 'Feutre',
    },
    youWon: 'Tu as gagné {amount}',
    youLost: 'Tu as perdu {amount}',
    cancel: 'Annuler et reprendre la mise',
    join: 'Rejoindre pour {amount}',
    offerDraw: 'Proposer la nulle',
    acceptDraw: 'Accepter la nulle',
    drawOffered: 'Nulle proposée',
    drawOfferedYou: 'L’autre joueur propose la nulle. Jouer un coup la refuse.',
    resign: 'Abandonner',
    resignSure: 'Abandonner et perdre la partie',
    rematch: 'Revanche',
    acceptRematch: 'Accepter la revanche',
    tx: {
      opening: 'Ouverture d’une partie',
      opened: 'Partie ouverte. En attente d’un joueur.',
      joining: 'Entrée dans la partie',
      joined: 'Tu as rejoint la partie. La distribution arrive dans quelques secondes.',
      moving: 'Coup',
      offering: 'Proposition de nulle',
      resigning: 'Abandon',
      cancelling: 'Annulation de la partie',
      lost: '{label} : ce n’est pas passé. Réessaie.',
    },
  },
  baccarat: {
    /** The page’s tag. */
    tag: 'Tables en direct',
    table: 'Table de baccara',
    player: 'Joueur',
    banker: 'Banque',
    /** Beside a hand’s total, for screen readers. */
    total: 'Total {n}',
    /** Beside a hand of eight or nine with two cards. */
    natural: 'Naturel',
    you: 'Toi',
    /** What a seat costs each hand. */
    entry: '{amount} le siège',
    pot: 'Pot {amount}',
    /** Which hand a table is at: of the hands it plays, or with no limit. */
    round: 'Main {n} sur {of}',
    roundOpen: 'Main {n}',
    /** A table’s creator. */
    by: 'Table de {name}',
    back: 'Toutes les tables',
    playerWins: 'Le Joueur gagne',
    bankerWins: 'La Banque gagne',
    tie: 'Égalité',
    youWon: 'Tu as gagné {amount}',
    youLost: 'Tu as perdu {amount}',
    push: 'Égalité : on te rend {amount}',
    waiting: 'En attente de joueurs',
    dealing: 'Les sièges sont payés. Les cartes arrivent dans quelques secondes.',
    deal: 'Distribuer les cartes',
    /** A player’s own card, face down, waiting to be turned. */
    tapToTurn: 'Touche ta carte pour la retourner',
    /** A free seat’s button: the side and the entry. */
    joinSide: 'S’asseoir avec {side} pour {amount}',
    freeSeat: 'Siège libre',
    /** The creator’s button to deal before every seat is taken, and why it is not there yet. */
    start: 'Distribuer maintenant',
    startHint: 'Tu peux distribuer dès que chaque camp a un joueur.',
    leave: 'Quitter la table',
    cancel: 'Fermer la table',
    nextHand: 'Prends un siège pour ouvrir la main suivante.',
    over: 'Cette table a joué ses mains.',
    /** Under a table and in the form of a new one: where a pot goes. */
    split:
      'Le camp gagnant se partage {prize} % du pot, le créateur de la table prend {royalty} % et la maison {fee} %. Une égalité rend chaque entrée.',
    rules:
      'Le programme distribue lui-même chaque main, à partir du hash d’un slot Solana encore à venir quand la donne a été fixée : aucun serveur ne voit les cartes avant. Les règles de tirage habituelles du punto banco s’appliquent, et la main la plus proche de 9 gagne.',
    loading: 'Recherche de la table…',
    offline: 'Hors connexion. La table revient avec la connexion.',
    gone: 'Cette table est fermée.',
    connect: 'Connecte un portefeuille pour jouer.',
    notSetUp: 'Le baccara n’est pas encore ouvert sur ce réseau.',
    paused: 'Les nouvelles tables et les sièges sont en pause.',
    /** The room’s tables, seen from above. */
    floor: {
      title: 'Tables',
      empty: 'Aucune table ouverte. Ouvre la première.',
      openOne: 'Ouvrir une table',
      /** Between the seats of the two sides: 2 vs 2. */
      vs: 'contre',
      open: 'Sièges en vente',
      dealing: 'Distribution',
      over: 'Jouée',
    },
    /** The form of a new table. */
    terms: {
      title: 'Ouvrir une table',
      entry: 'Entrée d’un siège (jetons)',
      minEntry: 'Au moins {amount}',
      format: 'Sièges : Joueur contre Banque',
      playerSeats: 'Sièges du Joueur',
      bankerSeats: 'Sièges de la Banque',
      rounds: 'Mains',
      one: 'Une main',
      many: 'Plusieurs',
      noLimit: 'Sans limite',
      seat: 'Ton siège',
      hostOnly: 'Seulement hôte',
      submit: 'Ouvrir la table',
      submitFor: 'Ouvrir et s’asseoir pour {amount}',
    },
    /** The signed-in players in the room. */
    people: {
      title: 'Dans la salle',
      empty: 'Personne n’est encore connecté.',
      invite: 'Inviter',
      invited: 'Invité',
      signIn: 'Connecte-toi pour apparaître ici.',
    },
    /** An invitation to a table, as a toast. */
    invite: {
      title: '{name} t’invite à une table',
      terms: '{player} contre {banker}, {amount} le siège',
      go: 'Voir la table',
    },
    /** The hands a table played, a bead each. */
    road: {
      title: 'Mains jouées',
      empty: 'Aucune main pour l’instant.',
    },
    phase: {
      seats: 'Places',
      deal: 'Donne',
      reveal: 'Révélation',
      result: 'Résultat',
    },
    tx: {
      opening: 'Ouverture d’une table',
      opened: 'Ta table est ouverte',
      joining: 'Prise d’un siège',
      joined: 'Tu es assis',
      leaving: 'Départ de la table',
      left: 'Ton entrée t’est rendue',
      starting: 'Lancement de la main',
      started: 'Les cartes arrivent dans quelques secondes',
      cancelling: 'Fermeture de la table',
      cancelled: 'Table fermée, les entrées sont rendues',
      dealing: 'Distribution des cartes',
      dealt: 'Les cartes sont sur la table',
    },
  },

  player: {
    page: 'Joueur',
    yourPage: 'Ma page',
    noProfile: 'Ce wallet n’a pas encore de profil.',
    wins: 'Tours gagnés',
    noWins: 'Aucune victoire pour l’instant.',
    bets: 'Dernières mises',
    noBets: 'Aucune mise à afficher.',
    record: 'Bilan',
    latest: 'Dernières parties',
    outcome: { w: 'Gagnée', l: 'Perdue', d: 'Nulle' },
  },

  share: {
    label: 'Partager',
    copied: 'Lien copié',
  },

  leaderboard: {
    title: 'Classement',
    description: 'Les joueurs qui ont le plus gagné sur S☉Lucky, cette semaine et depuis toujours.',
    week: 'Cette semaine',
    all: 'Depuis toujours',
    game: 'Jeu',
    allGames: 'Tous les jeux',
    record: 'Victoires {w} · Défaites {l} · Nuls {d}',
    empty: 'Aucune partie comptée pour l’instant.',
    failed: 'Impossible de charger le classement. Réessaie dans un instant.',
    counts:
      'Compte les parties que le site voit se terminer sur Solana : un tour de loterie ou de roulette compte son gagnant, une table ou une partie de Queens chaque joueur. Les semaines commencent le lundi à 00:00 UTC.',
  },

  siteChat: {
    title: 'Chat',
    description: 'Tout le site le lit ; les joueurs avec un profil y écrivent.',
  },

  /** The top of the play page: the round, its pot and its clock. */
  stage: {
    round: 'Manche {round}',
    winnerTakes: 'Le gagnant remporte {prize}',
    lastDraw: 'Dernier tirage',
    closesIn: 'Fermeture dans',
  },

  /** The play page's list of the connected wallet's tickets. */
  tickets: {
    none: 'Aucun ticket dans cette manche pour l’instant. Choisissez un numéro pour en avoir un.',
    connect: 'Connectez un wallet pour jouer. Vos tickets s’affichent ici.',
    missed: 'Raté',
    won: 'Gagnant',
  },

  /** The moment a round is drawn while the play page is open. */
  reveal: {
    title: 'La manche {round} est tirée',
    number: 'Numéro gagnant',
    youWon: 'Vous avez gagné {amount} !',
    winner: 'Le gagnant remporte {amount}',
    see: 'Voir le tirage',
    close: 'Fermer',
  },

  /** The right panel of the play page: past rounds. */
  history: {
    title: 'Historique',
    total: 'Total',
    games: 'partie | parties',
    spins: 'tour | tours',
    waiting: 'En attente du tirage',
    settle: 'Régler',
    settleDay: 'Régler le {day}',
    anyone:
      'N’importe qui peut clôturer, tirer et payer une manche terminée. Cela ne coûte que les frais de réseau ; le gain revient toujours au gagnant.',
    winners: 'Gagnants',
    noWinners: 'Pas encore de gagnant',
    firstDraw: 'Le premier gagnant apparaîtra ici.',
    chart: 'Cagnotte par manche',
    chartEmpty: 'Aucune manche terminée pour l’instant.',
    chartLabel:
      'Cagnotte de {n} manche, la plus récente ; la liste ci-dessous donne chaque valeur. | Cagnotte des {n} dernières manches ; la liste ci-dessous donne chaque valeur.',
  },

  status: {
    open: 'Ouverte',
    toClose: 'En attente de clôture',
    toDraw: 'En attente du tirage',
    checking: 'Vérification des propositions',
    unpaid: 'Tirée, non payée',
    paid: 'Payée',
  },

  /** The strip across the top of the play page. */
  live: {
    challenged: '{who} te défie à Queens',
    seeChallenge: 'Voir la partie',
    live: 'En direct',
    connecting: 'Connexion',
    offline: 'Hors ligne',
    atTable: '{n} à la table',
    picking: '{n} choisit | {n} choisissent',
    you: 'toi',
    joined: 'a rejoint',
    now: 'à l’instant',
    empty: 'La table est ouverte. Le prochain ticket s’affiche ici dès son arrivée.',
    emptyBets: 'Les mises sont ouvertes. La prochaine s’affiche ici dès son arrivée.',
    joinedOne: 'Un nouveau joueur a rejoint la table',
    joinedMany: '{n} nouveau joueur a rejoint la table | {n} nouveaux joueurs ont rejoint la table',
    hereNow: '{n} ici en ce moment',
    locked: '{who} a joué le {number}',
    lockedMany: '{who} a joué {n} numéros',
    potNow:
      'La cagnotte est maintenant de {pot} avec {n} ticket | La cagnotte est maintenant de {pot} avec {n} tickets',
    potBets: 'La cagnotte est maintenant de {pot} avec {n} mise | La cagnotte est maintenant de {pot} avec {n} mises',
    /** Toasts for the whole site (AppLive.vue); {who} is a flag and a @name or a short address. */
    login: '{who} vient de se connecter',
    signup: '{who} vient de rejoindre S☉Lucky',
    won: '{who} a gagné {amount}',
    wonWith: '{game}, avec le numéro {number}',
  },

  /** Progress toasts for a transaction: {label} is one of the actions below. */
  tx: {
    confirm: 'Confirme dans ton portefeuille…',
    cancel: 'Annuler',
    otherWay: 'Essayer autrement',
    abandoned:
      'La page n’attend plus ton portefeuille. S’il affiche encore la demande, refuse-la dans le portefeuille.',
    done: '{label} : terminé',
    cancelled: '{label} : annulé',
    failed: '{label} : échec',
    view: 'Voir la transaction',
    buying: 'Achat du numéro {number}',
    bought: 'Le numéro {number} est à toi. Bonne chance !',
    repin: 'Nouvelle fixation du slot de tirage du {day}',
    closing: 'Clôture du {day}',
    drawing: 'Tirage du {day}',
    paying: 'Paiement du gagnant du {day}',
    paid: 'Gain de {amount} versé au gagnant du {day}',
    settleFailed: 'Impossible de régler le {day}',
    slowSlot: 'Le cluster tarde à atteindre le slot de tirage. Réessaie dans une minute.',
    noWinner: 'Le ticket gagnant est introuvable.',
  },

  wallet: {
    connect: 'Se connecter',
    /** The badge on the wallet the site recommends (Solflare). */
    recommended: 'Recommandé',
    title: 'Connecte un portefeuille',
    description: 'N’importe quel portefeuille Solana compatible avec le Wallet Standard fonctionne.',
    none: 'Aucun portefeuille Solana n’a été trouvé dans ce navigateur. Installes-en un, puis recharge la page :',
    phone:
      'Les navigateurs mobiles n’ont pas d’extensions de portefeuille. Ouvre S☉Lucky dans l’app de ton portefeuille pour te connecter :',
    openIn: 'Ouvrir dans {wallet}',
    getApp: 'Pas encore d’app de portefeuille ? Installes-en une, puis ouvre S☉Lucky dedans :',
    failed: 'Impossible de connecter {wallet}',
    noAccount:
      '{wallet} n’a partagé aucun compte Solana. Ajoute ou sélectionne un compte Solana dans {wallet}, puis reconnecte-toi.',
    copied: 'Adresse copiée',
    balance: 'Solde',
    ticketsLeft: '{n} ticket restant | {n} tickets restants',
    needMore: 'il faut plus de SOL pour jouer',
    numbers: 'Tes numéros dans cette manche',
    copy: 'Copier l’adresse',
    explorer: 'Explorateur',
    play: 'Jouer',
    disconnect: 'Déconnecter',
  },

  /** The profile form (wallet/ProfileModal.vue): sign up, sign in on a new device, or edit. */
  profile: {
    title: {
      signup: 'Prends place',
      signin: 'Te revoilà',
      edit: 'Ton profil',
    },
    body: 'Choisis un nom, une tête et un drapeau. Tout le monde sur S☉Lucky les voit quand tu te connectes, quand tu mises et quand tu gagnes.',
    signinBody: 'Signe un message avec ton portefeuille pour te connecter en tant que {name} sur cet appareil.',
    name: 'Nom d’utilisateur',
    namePlaceholder: 'pirate_veinard',
    nameHint: 'De 3 à 15 lettres, chiffres ou _',
    nameTaken: 'Quelqu’un a déjà ce nom.',
    reroll: 'Autre tête',
    upload: 'Importer',
    badImage: 'Impossible d’utiliser cette image. Essaie-en une autre.',
    flag: 'Ton drapeau',
    adult: 'J’ai 18 ans ou plus',
    signNote:
      'Ton portefeuille te demande de signer un message : aucune transaction, aucuns frais. Ta session reste ainsi ouverte sur cet appareil pendant 30 jours.',
    join: 'Signer et rejoindre',
    signIn: 'Se connecter',
    save: 'Enregistrer',
    later: 'Plus tard',
    minting: 'Création de {name}',
    mintNote:
      'Ton portefeuille approuve d’abord une transaction qui lui attribue ce nom d’utilisateur sur Solana : tu paies le loyer du compte et les frais de réseau.',
    failed: 'Ton profil n’a pas été enregistré',
    /** In the wallet menu. */
    edit: 'Modifier le profil',
    create: 'Créer un profil',
  },

  round: {
    title: 'Manche du {day}',
    back: 'Retour au jeu',
    notDate:
      'Ce n’est pas une manche de ce jeu. Les manches quotidiennes sont nommées YYYY-MM-DD, les manches horaires YYYY-MM-DDTHH, celles de la roulette YYYY-MM-DDTHH:MM, et celles de Devine le numéro par leur numéro.',
    pruned: 'Cette manche n’est plus on-chain',
    prunedHint:
      'Le compte d’une manche de la roulette est fermé une heure après la fin de la manche, et son loyer retourne à la caisse ; une manche où personne n’a joué n’en a jamais eu. Son tirage reste dans l’historique des transactions du programme.',
    kicker: 'Manche',
    nobody: 'Personne n’a joué dans cette manche',
    beFirst: 'Sois la première personne à acheter un ticket dans cette manche.',
    onlyExists: 'Une manche n’existe qu’une fois son premier ticket vendu.',
    pot: 'Cagnotte',
    usd: '{usd} au cours du jour',
    winner: 'Gagnant',
    won: 'Gain {payout} · commission {fee}',
    unpaid: 'Pas encore payée',
    anyone: 'N’importe qui peut terminer cette manche. Cela ne coûte que les frais de réseau.',
    settle: 'Régler cette manche',
    sold: 'Tickets vendus',
    price: 'Prix du ticket',
    minBet: 'Mise minimale',
    fee: 'Commission de la maison',
    slot: 'Slot fixé',
    check: 'Vérifier le tirage',
    formula: 'aléa = sha256(entropie ‖ hash du slot ‖ slot de tirage ‖ adresse de la manche)',
    recompute: 'Recalculer dans mon navigateur',
    entropy: 'Entropie (chaque achat, hashé dans l’ordre)',
    slotHash: 'Hash du slot {slot} (lu par le programme dans la sysvar SlotHashes)',
    randomness: 'Aléa',
    winning: 'Ticket gagnant',
    winningFormula: 'les 8 premiers octets en u64 mod {count} = {drawn} ; le ticket le plus proche détient le {number}',
    winningFormulaRoulette:
      'les 8 premiers octets en u64 mod {count} = {drawn} ; la bille s’est arrêtée sur le {number}',
    ball: 'La bille s’est arrêtée sur',
    guessFormula:
      'les 8 premiers octets en u64 mod {left} (numéros pas encore essayés) = {r}, inférieur à {batch} (propositions de la vérification) : l’achat #{index} a trouvé le numéro',
    ok: 'Le tirage est conforme.',
    mismatch: 'Incohérence : le résultat enregistré ne correspond pas aux entrées.',
    got: 'Ton navigateur a obtenu {hash}… et le numéro {number}.',
    tickets: 'Tickets',
    ticketsHint:
      'Les tickets fermés par leurs propriétaires après le paiement n’apparaissent plus ici ; la manche garde les totaux.',
    noTickets: 'Plus aucun ticket ouvert pour cette manche.',
    account: 'Compte de la manche {address} · {day}',
  },

  country: {
    private: 'Pirate',
  },

  /** The error page (error.vue): a page that is not there (404), or one that broke. The lucky cat says the quips, the next one at each pet. */
  lost: {
    code: 'Erreur {code}',
    title: 'Pas de chance ici',
    body: 'Notre chat porte-bonheur a fait signe encore et encore, mais cette page n’est jamais venue.',
    brokenTitle: 'Quelque chose a cassé',
    brokenBody: 'Le chat porte-bonheur a fait tomber quelque chose de la table. Réessaie dans un instant.',
    home: 'Ramène-moi à l’accueil',
    retry: 'Réessayer',
    pet: 'Caresser le chat porte-bonheur',
    quips: {
      look: 'Miaou ? J’ai regardé sous chaque pièce. Rien.',
      wheel: '{code} n’est même pas sur la roue. Elle s’arrête à 99.',
      wave: 'Je fais signe pour la chance, pas pour les pages perdues.',
      fetch: 'Je te la rapporterais bien, mais je ne rapporte que des pièces.',
      bag: 'Pas dans mon sac porte-bonheur non plus.',
      again: 'Caresse-moi encore. Ça ne fera pas revenir la page, mais c’est agréable.',
      jackpot: 'Jackpot ! De caresses, hélas. La page a toujours disparu.',
    },
  },

  errors: {
    rejected: 'Tu as annulé la demande dans ton portefeuille.',
    taken: 'Quelqu’un détient déjà ce numéro dans cette manche. Choisis-en un autre.',
    funds: 'Pas assez de SOL dans le portefeuille.',
    noSol: 'Ce portefeuille n’a pas encore de SOL sur ce réseau. Ajoutes-en, puis réessaie.',
    wrongCluster:
      'Ton portefeuille a envoyé la transaction sur un autre réseau. Passe-le sur {network}, puis réessaie.',
    notSetUp: 'Ce jeu n’est pas encore configuré sur ce réseau.',
    outdated: 'L’app n’est plus à jour. Recharge la page, puis réessaie.',
    expired:
      'La transaction a expiré avant d’être confirmée. Vérifie l’activité de ton portefeuille avant de réessayer.',
    walletFailed:
      'Ton portefeuille a signalé « Unexpected error » et n’a pas signé. Ferme sa fenêtre, verrouille-le puis déverrouille-le ou redémarre l’extension, puis réessaie.',
    walletNetwork:
      'Vérifie que ton portefeuille est sur {network} (dans Phantom : Settings → Developer Settings → Testnet Mode), ou essaie un autre portefeuille.',
    rateLimited: 'L’endpoint RPC limite les requêtes (HTTP 429). Attends une minute et réessaie.',
    rpcHttp: 'L’endpoint RPC a répondu avec l’erreur HTTP {status}.',
    unknown: 'Une erreur s’est produite.',
    /** The program's own errors, in the order of programs/solucky/src/error.rs (codes 6000 and up). */
    program: {
      unauthorized: 'Seule l’autorité peut faire cela.',
      invalidTicketPrice: 'Le prix du ticket doit être d’au moins 10 jetons.',
      feeTooHigh: 'La commission dépasse le plafond de 20 %.',
      invalidMaxNumber: 'Le numéro le plus élevé doit être supérieur à zéro.',
      paused: 'Les ventes de tickets sont en pause.',
      wrongRound: 'Les tickets ne peuvent être achetés que pour la manche en vente.',
      numberOutOfRange: 'Le numéro est hors limites.',
      invalidCountry: 'Le pays doit être un code ISO 3166-1 alpha-2 en majuscules.',
      roundNotOpen: 'La manche n’est pas ouverte.',
      roundNotOver: 'La manche n’est pas encore terminée.',
      roundAlreadyDrawn: 'La manche a déjà été tirée.',
      drawStillPossible: 'Le tirage reste possible sur le slot fixé.',
      roundNotClosed: 'La manche n’est pas clôturée.',
      targetSlotNotReached: 'Le slot fixé n’a pas encore été atteint.',
      randomnessUnavailable:
        'Le hash du slot fixé n’est pas encore lisible ; réessaie sous peu, ou clôture à nouveau la manche une fois le slot expiré.',
      roundNotDrawn: 'La manche n’a pas été tirée.',
      notWinningTicket: 'Ce n’est pas le ticket gagnant.',
      roundNotSettled: 'La manche n’a pas été réglée.',
      overflow: 'Dépassement arithmétique.',
      priceChanged: 'Le prix du ticket est plus élevé que le prix que tu as accepté.',
      roundFull: 'Cette manche a vendu tous les tickets qu’elle peut contenir.',
      nothingToCheck: 'Il n’y a aucune nouvelle proposition à vérifier.',
      batchSealed: 'Les dernières propositions sont en cours de vérification ; réessaie dans quelques secondes.',
      invalidGame: 'Jeu inconnu.',
      ticketsMismatch: 'Donne un compte de ticket pour chaque numéro, et au moins un numéro.',
      wrongTicketAccount: 'Un compte de ticket ne correspond pas à son numéro.',
      allTaken: 'Tous les numéros étaient déjà pris. Choisis-en d’autres.',
      notSessionKey:
        'La clé de ce navigateur ne peut pas jouer ces jetons : approuve-la de nouveau avec ton portefeuille.',
      sessionExpired:
        'L’autorisation de ce navigateur à jouer tes jetons a pris fin : ton portefeuille la renouvelle à ta prochaine mise.',
      invalidSessionExpiry: 'Un navigateur peut jouer tes jetons pendant 30 jours au plus.',
      notPrunable: 'Seules les manches de la roulette peuvent être supprimées.',
      pruneTooEarly: 'Une manche reste on-chain pendant une heure après sa fin.',
      invalidBet: 'Une mise demande des numéros de 0 à 99 et un montant sur chacun.',
      betTooLow: 'La mise est inférieure au minimum de la table.',
      notWinningBet: 'Ce n’est pas une mise gagnante.',
      betWon: 'Cette mise a gagné : elle est payée, pas fermée.',
      stakeTooLow: 'La mise est inférieure au minimum de la table.',
      tableNotOpen: 'Cette table n’est plus ouverte.',
      seatTaken: 'Ce siège vient d’être pris. Choisis-en un autre.',
      tableStarted: 'La table a commencé : ses sièges sont fermés.',
      alreadySeated: 'Tu es déjà assis à cette table.',
      tableNotJoined: 'Cette table n’attend pas sa distribution.',
      tableNotDealt: 'Les cartes de cette table n’ont pas été distribuées.',
      ownTable: 'Tu ne peux pas rejoindre ta propre table.',
      tableChanged: 'La table a changé : sa mise ou son côté n’est pas celui que tu as accepté.',
      tableCloseTooEarly: 'Une table reste on-chain pendant une heure après sa distribution.',
      invalidMode: 'Cette mise ou cette pendule n’existe pas.',
      matchNotWaiting: 'Cette partie n’attend plus de joueur.',
      matchExpired: 'Personne n’a maintenu cette partie en attente. Sa mise retourne au joueur qui l’a ouverte.',
      matchStillWaiting: 'Cette partie attend encore un joueur.',
      matchChanged: 'La partie a changé : sa mise, sa commission ou sa pendule n’est pas celle que tu as acceptée.',
      ownMatch: 'Tu ne peux pas jouer contre toi-même.',
      notInvited: 'Cette partie est réservée à un autre joueur.',
      matchNotDealing: 'Cette partie n’attend pas sa distribution.',
      matchNotPlaying: 'Cette partie n’est pas en cours.',
      notInMatch: 'Tu ne joues pas dans cette partie.',
      notYourTurn: 'Ce n’est pas ton tour.',
      staleMove: 'L’échiquier avait déjà avancé quand ce coup est arrivé.',
      illegalMove: 'Ce coup n’est pas autorisé.',
      outOfTime: 'Ta pendule est tombée.',
      clockRunning: 'La pendule n’est pas tombée.',
      matchNotOver: 'Cette partie n’est pas terminée.',
      matchNotSettled: 'Cette partie n’a pas encore été payée.',
      matchCloseTooEarly: 'Une partie reste on-chain pendant une heure après sa fin.',

      notEnoughChips: 'Pas assez de jetons : achètes-en d’autres à la caisse.',
      wrongPurse: 'Ces jetons appartiennent à un autre joueur.',
      cashierLow:
        'La caisse ne peut pas payer ce montant pour l’instant. Essaie un montant plus petit, ou réessaie plus tard.',
      chestNotOnSale: 'Ce coffre n’est pas en vente pour l’instant.',
      badPrice: 'Ce n’est pas le prix SOL/USD de Pyth.',
      priceStale: 'Le prix du SOL est trop ancien : réessaie dans quelques secondes.',
      priceUncertain: 'Le prix du SOL est trop incertain pour l’instant : réessaie bientôt.',
    },
  },

  legal: {
    kicker: 'Légal',
    updated: 'Dernière mise à jour : {date}',
    onThisPage: 'Sur cette page',
    others: 'Autres documents juridiques',
    translated:
      'Cette page est une traduction de l’original anglais. En cas de divergence, c’est la version anglaise qui fait foi.',
    readEnglish: 'La lire en anglais',
    repository: 'dépôt source',

    pages: {
      notice: {
        label: 'Mentions légales',
        description: 'Qui gère S☉Lucky, comment nous joindre, et les documents qui s’appliquent.',
      },
      terms: {
        label: 'Conditions d’utilisation',
        description: 'Les règles pour utiliser le site et jouer, et ce que le programme promet et ne promet pas.',
      },
      privacy: {
        label: 'Politique de confidentialité',
        description: 'Ce qui est public sur Solana, ce que voient nos serveurs, et ce que nous ne collectons jamais.',
      },
      cookies: {
        label: 'Cookies et stockage',
        description: 'Pas de cookies, pas de traceurs : les réglages que l’appli garde dans ton navigateur.',
      },
      play: {
        label: 'Jeu responsable',
        description: 'Comment fonctionnent les chances, et où trouver de l’aide si jouer n’est plus un plaisir.',
      },
    },

    notice: {
      description: 'Qui gère S☉Lucky, comment nous joindre, et les documents qui s’appliquent quand tu l’utilises.',
      operator: {
        title: 'Qui gère S☉Lucky',
        body: 'S☉Lucky est conçu et géré par {operator}. Tu peux nous écrire par e-mail à {email} et en savoir plus à notre sujet sur {site}.',
      },
      software: {
        title: 'Le programme et le site',
        intro: 'S☉Lucky se compose de deux parties :',
        program:
          '{name}, un programme Solana qui vend les tickets, détient la cagnotte de chaque jour et paie le gagnant. Ce site utilise le programme à l’adresse {address} sur Solana {cluster}. N’importe qui peut l’utiliser directement, sans passer par ce site.',
        programName: 'Le programme',
        site: '{name}, qui affiche les données publiques du programme et t’aide à envoyer des transactions depuis ton propre portefeuille, ou depuis la clé que ton portefeuille lui laisse garder dans ton navigateur pour jouer tes jetons. Nos serveurs ne détiennent jamais tes clés ni ton SOL.',
        siteName: 'Ce site',
      },
      documents: {
        title: 'Documents',
        intro: 'Utiliser le site implique d’accepter ces documents :',
      },
      security: {
        title: 'Signaler un problème de sécurité',
        body: 'Merci de ne pas ouvrir d’issue publique. Écris à {email} avec l’objet {subject}, et ne fais jamais de tests sur les fonds d’autres joueurs : utilise le devnet ou un validateur local. La politique de sécurité, {file} dans le {repository}, explique quoi inclure et ce qui entre dans le périmètre.',
      },
      license: {
        title: 'Licence open source',
        body: 'Le programme, l’appli et les scripts de l’opérateur sont open source sous licence MIT ({file} dans le {repository}), © {years} {operator}. La licence couvre le code ; les {terms} couvrent l’utilisation de ce site.',
      },
    },

    terms: {
      description: 'Les règles d’utilisation de S☉Lucky, et ce que son programme promet et ne promet pas.',
      agreement: {
        title: 'Ces conditions',
        p1: 'Ces conditions s’appliquent quand tu utilises le site web et l’appli S☉Lucky, gérés par {operator} (« nous »). En les utilisant, tu acceptes ces conditions, ainsi que la {privacy} et la page {cookies}. Si tu ne les acceptes pas, n’utilise pas le site.',
        p2: 'Le jeu lui-même est un programme Solana : un logiciel open source qui tourne sur le réseau Solana, et non sur nos serveurs. Le site est une façon de l’utiliser ; n’importe qui peut aussi utiliser le programme directement.',
      },
      eligibility: {
        title: 'Qui peut jouer',
        age: 'Tu dois avoir 18 ans ou plus.',
        legal:
          'Tu ne peux jouer que là où les loteries et les jeux de hasard en ligne te sont permis par la loi. Il t’appartient de le vérifier ; nous ne vérifions pas où tu te trouves.',
        own: 'Ne joue pas pour quelqu’un d’autre, ni avec du SOL qui ne t’appartient pas.',
      },
      money: {
        title: 'SOL de test et SOL réel',
        test: 'Ce site tourne sur {cluster}. Les jetons coûtent du SOL de test, gratuit sur un faucet et sans valeur : il ne peut pas être échangé contre de l’argent réel, pas plus que les jetons ou ce que tu gagnes avec.',
        real: 'Ce site tourne sur {cluster}. Les jetons coûtent du SOL réel et se revendent contre du SOL réel.',
      },
      rounds: {
        title: 'Comment fonctionne une manche',
        intro: 'Le programme applique ces règles ; le site ne fait que les afficher :',
        day: 'S☉Lucky propose quatre jeux. À la roulette, une manche a lieu par minute UTC ; dans la loterie quotidienne, par jour UTC, de 00:00 UTC au minuit suivant ; dans la loterie horaire, par heure UTC. Dans Devine le numéro, une manche n’a pas d’heure de fin : elle dure jusqu’à ce qu’une proposition trouve son numéro.',
        number:
          'Un ticket correspond à un numéro, de 0 au numéro le plus élevé fixé dans la configuration du programme, ou de 0 à 99 à la roulette. Chaque numéro ne peut être détenu que par un seul ticket par manche.',
        price:
          'Chaque jeu a son propre prix de ticket et sa propre commission de la maison. Ils sont copiés, avec le numéro le plus élevé, à l’ouverture d’une manche, et restent fixes pour cette manche. La commission ne peut jamais dépasser 20 % de la cagnotte. Quand tu achètes, tu ne paies jamais plus que le prix qui t’a été affiché.',
        pot: 'Le prix de chaque ticket va dans la cagnotte de la manche, comptée en jetons dans le compte propre de la manche sur Solana. Dans les loteries, un numéro aléatoire entre 0 et le numéro le plus élevé est tiré, et le ticket le plus proche gagne ; en cas d’égalité, le numéro le plus bas l’emporte. À la roulette, les joueurs misent contre la banque de l’opérateur les montants de leur choix sur les numéros de 0 à 99 ; un numéro aléatoire entre 0 et 99 est tiré, et chaque mise qui le couvre gagne son montant multiplié par 100 divisé par le nombre de numéros qu’elle couvre, moins l’avantage de la maison fixé dans le compte du jeu, arrondi à l’inférieur. La banque n’accepte aucune mise qui porterait ce qu’elle peut devoir au-delà d’un dixième de ses jetons. 1 % de chaque mise va au jackpot de la roulette. Dans Devine le numéro, les nouvelles propositions sont vérifiées par lots : un lot contient le numéro avec une probabilité égale à ses propositions divisées par les numéros pas encore essayés, la même que pour un numéro caché à l’ouverture de la manche.',
        draw: 'Une fois qu’une manche de loterie est terminée, ou dès que de nouvelles propositions attendent une vérification, n’importe qui peut clôturer la manche, la tirer et la payer. Le propriétaire du ticket gagnant reçoit 80 % de la cagnotte, la maison garde sa commission, et le reste demeure dans le programme pour être tiré lors de la manche suivante du jeu. À la roulette, la banque paie à chaque mise gagnante son gain, avec la même proportion de jetons bonus que sa mise, et garde les mises perdantes. Un tirage de la roulette qui paie un gain décroche le jackpot avec une chance sur 1 440 ; les mises gagnantes d’un tirage qui le décroche se partagent 90 % du jackpot au prorata de leurs gains, et 10 % y restent.',
        rent: 'La caisse récupère le loyer des comptes des jeux quand ils ferment : les tickets et les mises une fois leur manche payée, une manche de la roulette une heure après sa fin. Le compte d’une manche de loterie reste sur Solana pour de bon, comme registre public de la manche.',
        queens:
          'Queens se joue entre deux joueurs, pas en manches. Les deux engagent la même mise en jetons, détenue par le compte propre à la partie sur Solana. Le programme distribue à chaque joueur un roi, une à trois dames et un joker à partir d’un hash de bloc que personne ne connaît quand le second joueur rejoint, vérifie chaque coup et les deux pendules, et paie : le gagnant reçoit les deux mises moins la commission de la maison, et une nulle rend chaque mise sans commission. Un joueur dont la pendule tombe perd, sauf si l’autre joueur n’a plus de dame, de tour ni de pion, auquel cas la partie est nulle. Une partie que personne n’a rejointe rend sa mise au joueur qui l’a ouverte.',
      },
      wallet: {
        title: 'Ton portefeuille et tes transactions',
        own: 'Tu joues avec ton propre portefeuille. Nous ne détenons jamais tes clés. Tes jetons sont détenus par le programme pour ton portefeuille : seul ton portefeuille peut les acheter ou les vendre, et nous ne pouvons pas les déplacer.',
        sign: 'Tu signes chaque transaction toi-même, ou avec la clé que ton portefeuille laisse ton navigateur garder, et tu paies les frais de réseau de Solana. Les transactions confirmées sont définitives : nous ne pouvons ni les annuler, ni les inverser, ni les rembourser.',
        public:
          'Le numéro d’un ticket, l’adresse de son propriétaire et le drapeau de pays que tu choisis pour lui sont publics sur Solana, pour de bon. La {privacy} explique ce que cela implique.',
        keys: 'Garde les clés de ton portefeuille en sécurité. Personne, pas même nous, ne peut les récupérer pour toi.',
      },
      operator: {
        title: 'Ce que l’opérateur peut et ne peut pas faire',
        intro: 'La configuration du programme a une autorité, qui peut :',
        price:
          'modifier le prix du ticket de chaque jeu (au moins 10 jetons) et sa commission de la maison (au plus 20 %), avec effet à partir de la prochaine manche de ce jeu qui s’ouvre ;',
        pause:
          'suspendre et reprendre l’ouverture de nouvelles manches et la vente de coffres. Une pause empêche l’ouverture de nouvelles manches et la vente de coffres : une manche déjà en vente continue jusqu’à sa fin, toute manche peut toujours être tirée et payée, et les jetons peuvent toujours être revendus ;',
        other: 'changer la trésorerie, le numéro le plus élevé, et l’autorité elle-même.',
        cannot:
          'Le code du programme ne permet ni à l’autorité ni à personne d’autre de retirer des jetons de la cagnotte d’une manche ou de les créditer ailleurs qu’à ses gagnants, à la commission de la maison, à la banque de la maison et à la manche suivante ou au jackpot du jeu, de prélever plus que la commission, de déplacer les jetons d’un joueur, ou de faire payer à un acheteur plus que le prix qui lui a été affiché.',
        upgrade:
          'Le programme peut être mis à niveau : quiconque détient son autorité de mise à niveau pourrait déployer un code différent, tu fais donc confiance à cette personne jusqu’à ce que le programme soit rendu immuable ou confié à un multisig. Le code source de chaque version est public, et un programme déployé peut être vérifié par rapport à lui, comme l’explique la section « Verifiable builds » du README.',

        cashier:
          'choisir les coffres en vente, et transférer du SOL de la caisse vers la trésorerie. Rien on-chain ne limite cela au SOL dont les jetons en jeu n’ont pas besoin : la revente des jetons dépend donc de l’opérateur, qui doit garder la caisse approvisionnée ;',
      },
      risks: {
        title: 'Risques',
        intro: 'En jouant, tu acceptes que :',
        bugs: 'les logiciels peuvent avoir des bugs, y compris le programme, l’appli et ton portefeuille, et un bug pourrait te coûter tes jetons ou ton SOL ;',
        network:
          'Solana ou l’endpoint RPC qu’utilise le site peuvent être lents, congestionnés ou hors service, et une transaction peut échouer ou arriver après la clôture d’une manche ;',
        draw: 'le tirage utilise le hash d’un slot Solana que personne ne connaît à la clôture d’une manche ou au scellement d’un lot de propositions. Les joueurs ne peuvent pas le prédire, mais le validateur qui produit ce slot pourrait l’influencer, et quiconque clôture une manche pourrait retenir un tirage défavorable jusqu’à ce que ce slot ne puisse plus être lu. Ce n’est pas un oracle d’aléa vérifiable ;',
        site: 'le site peut être indisponible à tout moment. Le programme, et tes tickets, continuent de fonctionner sans lui ;',
        law: 'les lois sur les loteries et les crypto-actifs diffèrent d’un pays à l’autre et peuvent changer.',
      },
      use: {
        title: 'Utiliser le site loyalement',
        body: 'N’attaque pas et ne surcharge pas le site ou ses serveurs, n’essaie pas de contourner leurs limites, ne gêne pas les autres joueurs et n’utilise pas le site pour enfreindre la loi. Nous pouvons bloquer l’accès à quiconque le fait.',
      },
      liability: {
        title: 'Aucune garantie',
        body: 'Le site et le programme sont fournis « en l’état », sans aucune garantie. Dans la mesure permise par la loi, nous ne sommes responsables d’aucune perte découlant de leur utilisation, y compris des tickets perdus, des transactions échouées ou tardives, des bugs, des problèmes de réseau ou un tirage que tu jugerais injuste. Rien dans ces conditions ne limite une responsabilité que la loi ne nous permet pas de limiter.',
      },
      openSource: {
        title: 'Open source',
        body: 'Le programme, l’appli et les scripts de l’opérateur sont open source sous licence MIT : consulte le {repository}. Cette licence couvre le code ; ces conditions couvrent l’utilisation de ce site.',
      },
      changes: {
        title: 'Modifications',
        body: 'Nous pouvons mettre à jour ces conditions. La date en haut de la page indique la dernière modification, et la version affichée ici s’applique à partir de cette date.',
      },
      contact: {
        title: 'Contact',
        body: 'Pour toute question sur ces conditions : {email}.',
      },

      chips: {
        title: 'Jetons',
        value:
          'Chaque jeu se joue en jetons, comptés dans un compte que le programme tient pour ton portefeuille. 100 jetons valent un dollar américain : un coffre est affiché en dollars et payé en SOL au prix SOL/USD de Pyth, pris au bas de son intervalle de confiance. Le programme refuse un prix de plus de deux minutes ou dont l’incertitude dépasse 2 %.',
        bonus:
          'Les plus gros coffres comprennent des jetons bonus : 10 % du coffre de 1 000, 20 % de celui de 10 000, 30 % de celui de 100 000, 40 % de celui de 1 000 000 et 50 % de celui de 10 000 000, qui n’est en vente que lorsque l’opérateur l’ouvre. Les jetons bonus sont dépensés avant tes autres jetons à la roulette et dans les loteries, ne peuvent pas être misés aux tables ni dans Queens, et ne peuvent pas être vendus. Une cagnotte qui contient des jetons bonus paie ses gagnants en bonus dans la même proportion, arrondie au supérieur.',
        sell: 'Tu peux revendre des jetons à tout moment, même quand les jeux sont en pause, contre du SOL au prix de Pyth pris en haut de son intervalle de confiance, moins la commission de 10 % de la caisse, tant que la caisse détient assez de SOL pour payer.',
        key: 'Ton portefeuille peut autoriser une clé gardée dans ton navigateur à jouer tes jetons pendant 30 jours au plus, pour que tes mises ne demandent aucune validation dans le portefeuille, et donne à cette clé un peu de SOL pour les frais de réseau. La clé peut seulement miser tes jetons dans les jeux : acheter et vendre des jetons passe toujours par ton portefeuille.',
        rent: 'Ton premier achat paie le loyer du compte qui contient tes jetons. La caisse paie le loyer de tous les autres comptes qu’ouvrent les jeux.',
      },
    },

    privacy: {
      description: 'Ce qui est public sur Solana, ce que voient nos serveurs, et ce que nous ne collectons jamais.',
      summary: {
        title: 'En bref',
        account: 'Il n’y a ni compte, ni e-mail, ni inscription. Tu joues avec un portefeuille.',
        cookies:
          'Le site ne dépose aucun cookie et ne charge aucun outil d’analyse, aucune publicité ni aucun traceur.',
        database:
          'Nous ne gardons que ce que cette page indique, et nous ne vendons ni ne partageons de données sur toi.',
        public:
          'Tes tickets sont publics sur Solana, par conception : c’est ce qui permet à n’importe qui de vérifier le jeu.',
        controller: '{operator} gère le site et est responsable des données qu’il traite.',
      },
      onChain: {
        title: 'Ce qui est public sur Solana',
        intro: 'Quand tu achètes un ticket, la transaction et le compte du ticket enregistrent publiquement :',
        address: 'l’adresse de ton portefeuille, et les transactions qu’il signe ;',
        number: 'le numéro que tu as choisi, la manche et l’heure de l’achat ;',
        flag: 'le drapeau de pays que tu as choisi pour le ticket, ou aucun si tu gardes le drapeau 🏴‍☠️ Pirate.',
        ledger:
          'Quand une manche est tirée, son compte enregistre aussi l’adresse du gagnant, le numéro gagnant et son drapeau, ainsi que le gain versé. Tes jetons sont comptés dans un compte dont l’adresse découle de celle de ton portefeuille, donc n’importe qui peut voir combien tu en as. Solana est un registre public : n’importe qui peut lire ces données, beaucoup de gens en conservent des copies, et elles y restent pour de bon. Fermer un ticket supprime son compte, mais les transactions qui l’ont créé et fermé restent dans le registre. Ni nous ni personne d’autre ne pouvons le modifier ou le supprimer.',
        link: 'Une adresse de portefeuille n’est pas ton nom, mais elle peut être reliée à toi, par exemple via une plateforme d’échange que tu as utilisée. Utilise un portefeuille séparé si tu veux garder ton jeu à l’écart du reste de ton activité.',
      },
      servers: {
        title: 'Ce que voient nos serveurs',
        visit: 'À chaque visite',
        visitBody:
          'Le site est hébergé chez Cloudflare. Comme tout site web, il reçoit ton adresse IP, l’agent utilisateur de ton navigateur et les pages que tu demandes, pour te les servir et protéger le site contre les abus. Cloudflare conserve des journaux d’exploitation pendant une durée limitée, selon sa {policy}. Nous ne les utilisons que pour faire fonctionner et réparer le site.',
        policy: 'propre politique de confidentialité',
        live: 'La table en direct',
        liveBody:
          'Tant que le site est ouvert, ton navigateur garde une connexion avec notre serveur pour que tout le monde puisse voir qui est là et ce qui se passe. Tout le monde sur le site voit un identifiant aléatoire propre à cette seule connexion, le drapeau que tu as choisi (🏴‍☠️ si tu gardes le drapeau Pirate), le fait que tu sois en train de saisir un numéro, jamais le numéro lui-même, et le fait que tu viennes d’acheter des tickets dans un jeu. Quand tu achètes, ta page envoie aussi la manche et tes numéros : notre serveur lit ces tickets sur Solana et montre à tout le monde le nom et l’image de ton profil, ou l’adresse abrégée de ton portefeuille si tu n’as pas de profil, avec tes numéros et la cagnotte. Les gains que verse notre serveur s’affichent de la même façon. Si tu es connecté, tout le monde voit aussi ton nom et ton image quand tu arrives. Rien de cette connexion n’est stocké ni conservé après sa fermeture.',
        profile: 'Ton profil',
        profileBody:
          'Si tu crées un profil, notre serveur l’enregistre sous l’adresse de ton portefeuille : ton nom d’utilisateur, ton drapeau, ton image (une image générée, ou celle que tu importes, réduite à 64 pixels) et la date à laquelle tu as confirmé avoir 18 ans ou plus. Il est public : n’importe qui peut le consulter à partir de ton adresse, et tout le monde sur le site le voit à côté de tes mises et de tes gains. Pour te connecter, ton portefeuille signe un message qui mentionne ce site, ton adresse, ta confirmation 18+ et une expiration 30 jours plus tard. Ton navigateur garde cette signature et l’envoie quand tu visites le site ; notre serveur la vérifie et ne la conserve pas. Tu peux modifier ton profil à tout moment ; pour le faire supprimer, écris à {email}.',
        leaderboard: 'Le classement',
        leaderboardBody:
          'Notre serveur compte, par adresse de portefeuille, les parties qu’il voit se terminer sur Solana : victoires, défaites, nuls et ce que chaque victoire a rapporté, au total, cette semaine et par jeu, ainsi que les 50 dernières parties de chaque portefeuille. Un tour de loterie ou de roulette ne compte que son gagnant ; une table ou une partie de Queens compte chaque joueur. Tout vient de données publiques de Solana et est public aussi, dans le classement et sur la page de chaque joueur. Pour faire supprimer ton bilan, écris à {email}.',
        chat: 'Les chats',
        chatBody:
          'Si tu écris dans le chat d’une table ou dans le chat du site, notre serveur garde ta ligne avec l’adresse de ton portefeuille et l’heure, parmi les 50 dernières lignes de ce chat, et tout le site la voit avec ton nom de profil et ton image. L’opérateur peut retirer des lignes et bannir un portefeuille qui enfreint les règles : un portefeuille banni ne peut plus écrire, inviter personne ni modifier son profil, et ses lignes quittent le chat du site.',
        reportBody:
          'Si tu signales une ligne du chat, notre serveur garde l’adresse de ton portefeuille avec la ligne, l’adresse de son auteur et l’heure, parmi les 200 derniers signalements, pour que l’opérateur les lise.',
        price: 'Le prix du SOL',
        priceBody:
          'Pour afficher en dollars le SOL de ton portefeuille, notre serveur récupère le prix du SOL auprès de Coinbase, ou de CoinGecko si Coinbase ne répond pas, et le met en cache pendant une minute. Ces requêtes partent de notre serveur et ne contiennent rien sur toi. Les prix de la caisse viennent du compte de prix de Pyth sur Solana, que l’appli lit comme les jeux.',
        push: 'Notifications des tirages',
        pushBody:
          'Si tu actives les notifications d’un jeu, ton navigateur donne à notre serveur un abonnement push : une adresse auprès du service push de ton navigateur (géré par Google, Mozilla, Apple ou Microsoft, selon le navigateur) et les clés pour lui chiffrer des messages. Nous le gardons avec ta langue et les jeux choisis, et rien d’autre : ni adresse de portefeuille, ni adresse IP. Quand une manche de l’un de ces jeux est gagnée, notre serveur envoie le résultat, chiffré, via ce service push, qui le remet à ton navigateur selon sa propre politique. Couper les notifications supprime l’abonnement, et nous le supprimons aussi quand le service push nous indique qu’il n’existe plus.',
        pushTablesBody:
          'Si tu actives aussi les notifications de tes tables et parties, ce qui demande de te connecter, nous gardons aussi l’abonnement sous l’adresse de ton portefeuille, pour que tes tables et parties puissent te joindre : ton tour, une table qui commence, un gain versé, une invitation ou un défi. Les couper supprime l’adresse.',
      },
      thirdParties: {
        title: 'Services qu’utilise ton navigateur',
        rpc: '{name}, depuis lequel l’appli lit le jeu et par lequel elle envoie tes transactions : {endpoint}. Il reçoit ton adresse IP et les comptes que l’appli consulte, y compris celui de ton portefeuille une fois que tu l’as connecté, selon la politique de son opérateur.',
        rpcName: 'Un endpoint RPC Solana',
        rpcHost: '{host} sur ce site',
        rpcPublic: 'l’endpoint public de Solana pour {cluster}',
        wallet:
          '{name}, comme Solflare, Phantom ou Backpack, qui est un logiciel de son propre éditeur, avec sa propre politique. Le site lui demande seulement de se connecter et de signer les transactions que tu approuves.',
        walletName: 'Ton portefeuille',
        links:
          '{name} : Solana Explorer, le faucet Solana, GitHub et nos comptes sur les réseaux sociaux sont d’autres sites, avec leurs propres politiques.',
        linksName: 'Les liens que tu ouvres',
        own: 'Les polices, les sons et les images viennent de notre propre domaine : charger le site ne contacte donc personne d’autre.',
      },
      browser: {
        title: 'Ce qui reste dans ton navigateur',
        body: 'L’appli garde quelques réglages dans le stockage local de ton navigateur : ton thème, ton dernier portefeuille, ta connexion, ton choix de pays, le réglage du son, ta langue, l’apparence du plateau de Queens, le style de la caisse, la salle de la roulette et les joueurs que tu as mis en sourdine. La page {cookies} les liste. Si tu achètes des jetons, l’appli garde aussi dans l’IndexedDB de ton navigateur une clé que ton portefeuille autorise à jouer tes jetons : la page peut signer avec elle, jamais la lire.',
        cache:
          'Pour s’ouvrir sans connexion, l’appli garde aussi des copies des pages que tu visites et de ses propres fichiers dans le stockage de cache de ton navigateur. Chaque nouvelle version du site les remplace.',
      },
      purposes: {
        title: 'Pourquoi, et ce que nous ne faisons jamais',
        body: 'Nous ne traitons les données ci-dessus que pour afficher le site, faire tourner le jeu auquel tu demandes à jouer, sécuriser le site et corriger les problèmes. Nous ne te pistons pas, ne créons pas de profils publicitaires, n’affichons pas de publicités, ne vendons pas de données et ne les partageons pas avec des annonceurs.',
      },
      rights: {
        title: 'Tes choix et tes droits',
        flag: 'Tu peux jouer sans drapeau de pays, sous le drapeau 🏴‍☠️ Pirate, et sans profil.',
        clear:
          'Tu peux effacer les réglages enregistrés dans ton navigateur à tout moment, et utiliser un nouveau portefeuille quand tu veux.',
        law: 'Selon l’endroit où tu vis, tu peux avoir le droit d’accéder aux données personnelles te concernant, de les corriger ou de les supprimer, ou de t’opposer à leur utilisation. Écris à {email} et nous te répondrons. Hormis le profil que tu peux choisir de créer, nous ne détenons presque rien sur toi, et nous ne pouvons ni modifier ni supprimer ce qui se trouve sur Solana.',
      },
      children: {
        title: 'Enfants',
        body: 'S☉Lucky s’adresse aux personnes de 18 ans et plus. Nous ne traitons pas sciemment de données concernant des personnes plus jeunes.',
      },
      changes: {
        title: 'Modifications et contact',
        body: 'Nous mettrons à jour cette page quand le site changera sa façon de traiter les données ; la date en haut de la page indique la dernière modification. Questions : {email}.',
      },
    },

    cookies: {
      description:
        'Pas de cookies, pas de traceurs : les réglages que l’appli garde dans ton navigateur, et comment les supprimer.',
      none: {
        title: 'Pas de cookies',
        p1: 'S☉Lucky ne dépose aucun cookie et ne charge aucun script d’analyse, de publicité ou de suivi. La politique de sécurité du site n’autorise que les scripts de son propre domaine.',
        p2: 'Notre hébergeur, Cloudflare, peut déposer des cookies de sécurité strictement nécessaires, comme {cookie}, quand sa protection contre les bots est active. Cloudflare s’en sert pour distinguer les humains des bots, comme l’explique sa {list}.',
        list: 'liste des cookies',
      },
      storage: {
        title: 'Ce que l’appli garde dans ton navigateur',
        intro:
          'L’appli enregistre quelques réglages dans le stockage local de ton navigateur, pour qu’ils soient toujours là la prochaine fois. Ils restent sur ton appareil, à deux exceptions près : le drapeau que tu choisis figure sur les tickets que tu achètes et s’affiche pour tout le monde sur le site pendant que tu y es, et ta connexion part vers notre serveur quand tu visites le site, et celui-ci vérifie qu’elle est bien la tienne.',
        key: 'Clé',
        holds: 'Contenu',
        saved: 'Enregistré',
        wallet: 'L’extension de ton portefeuille garde ses propres données, selon la politique de son éditeur.',
        cache:
          'Pour s’ouvrir sans connexion, l’appli garde aussi des copies des pages que tu visites et de ses propres fichiers dans le stockage de cache de ton navigateur ; chaque nouvelle version du site les remplace. Si tu actives les notifications des tirages, ton navigateur garde aussi l’abonnement push jusqu’à ce que tu les coupes. Si tu achètes des jetons, il garde aussi dans IndexedDB la clé que ton portefeuille autorise à les jouer. Effacer les données de ce site supprime le tout.',
      },
      keys: {
        theme: {
          holds: 'Ton thème clair ou sombre.',
          when: 'Quand tu changes de thème.',
        },
        look: {
          holds: 'Le thème que tu as choisi : les couleurs du site.',
          when: 'Quand tu choisis un thème.',
        },
        wallet: {
          holds:
            'Le nom du dernier portefeuille que tu as connecté et son adresse, pour que l’appli puisse le reconnecter.',
          when: 'Quand tu connectes un portefeuille ; supprimé quand tu le déconnectes.',
        },
        session: {
          holds:
            'Ta connexion : le message signé par ton portefeuille, avec ton adresse et sa date d’expiration, pour que ta session reste ouverte pendant 30 jours.',
          when: 'Quand tu te connectes ou crées ton profil ; supprimé quand tu déconnectes ton portefeuille.',
        },
        country: {
          holds: 'Le drapeau de pays que tu as choisi pour tes tickets, ou le drapeau 🏴‍☠️ Pirate.',
          when: 'Quand tu choisis un drapeau.',
        },
        sound: {
          holds: 'Si les sons sont activés ou non.',
          when: 'Quand tu coupes ou réactives le son.',
        },
        lang: {
          holds: 'La langue que tu as choisie, pour que l’appli ne t’en propose plus une autre.',
          when: 'Quand tu choisis une langue, ou réponds à la proposition de lire le site dans la tienne.',
        },
        queensLook: {
          holds: 'Les pièces et le plateau choisis pour le plateau 3D de Queens.',
          when: 'Quand tu les choisis au-dessus d’une partie de Queens.',
        },
        muted: {
          holds:
            'Les joueurs que tu as mis en sourdine : leurs lignes de chat et leurs invitations restent masquées sur cet appareil.',
          when: 'Quand tu mets un joueur en sourdine dans un chat, ou l’en retires.',
        },
        cashierLook: {
          holds: 'Le style que tu as choisi en dernier dans la caisse.',
          when: 'Quand tu choisis un style dans la caisse.',
        },
        room: {
          holds: 'La salle que tu as choisie pour la table de la roulette.',
          when: 'Quand tu choisis une salle à la roulette, ou le thème Chinois ou Vegas.',
        },
      },
      clear: {
        title: 'Les supprimer',
        disconnect: 'Déconnecte ton portefeuille dans l’appli pour supprimer {key} et {session}.',
        site: 'Efface les données de ce site dans les réglages de ton navigateur pour les supprimer toutes.',
        private: 'Dans une fenêtre de navigation privée, elles sont supprimées quand tu la fermes.',
        reset: 'Les supprimer ne fait que réinitialiser ces réglages ; tes tickets sont sur Solana et restent à toi.',
      },
      banner: {
        title: 'Pourquoi il n’y a pas de bandeau cookies',
        body: 'Rien ici ne te suit, et chaque réglage ci-dessus n’existe que parce que tu l’as défini. Il n’y a donc rien à accepter ni à refuser.',
      },
    },

    play: {
      description: 'Comment fonctionnent les chances, et où trouver de l’aide si jouer n’est plus un plaisir.',
      basics: {
        title: 'Avant de jouer',
        age: 'S☉Lucky s’adresse aux personnes de 18 ans et plus, là où les loteries sont légales.',
        test: 'Ce site tourne sur Solana {cluster} : les jetons coûtent du SOL de test, gratuit et sans valeur. C’est un bon moyen de voir comment fonctionne le jeu sans rien dépenser.',
        real: 'Ce site tourne sur Solana Mainnet : les jetons coûtent du SOL réel.',
        fun: 'Joue pour le plaisir, jamais pour gagner de l’argent ou pour récupérer de l’argent perdu.',
      },
      odds: {
        title: 'Connais tes chances',
        same: 'Dans les loteries, le ticket le plus proche d’un numéro aléatoire gagne : ta chance est la part de la plage de numéros plus proche de tes numéros que de ceux de n’importe qui d’autre. À la roulette, une mise qui couvre n des 100 numéros gagne avec une chance de n sur 100. Dans Devine le numéro, chaque vérification trouve le numéro avec une probabilité égale aux nouvelles propositions divisées par les numéros pas encore essayés.',
        label:
          'Aucun numéro ne porte plus chance qu’un autre : le numéro tiré a autant de chances d’être n’importe quel numéro de la plage.',
        fee: 'Le gagnant reçoit 80 % de la cagnotte. La commission de la maison, que le programme plafonne à 20 %, est prélevée sur le reste, et le solde va à la manche suivante du jeu. À la roulette, une mise paie sa cote juste moins l’avantage de la maison, et 1 % de la mise alimente le jackpot. Donc, sur l’ensemble des joueurs, les tickets et les mises rendent l’argent dépensé pour eux moins cette commission ou cet avantage : en moyenne, un ticket ou une mise rapporte moins que ce qu’il a coûté.',
        nothing: 'Rien sur le site ne change ces chances.',
      },
      final: {
        title: 'Les tickets sont définitifs',
        body: 'Un ticket ou une mise ne peut être ni annulé ni remboursé une fois placé. Les jetons peuvent être revendus, mais la caisse garde 10 %, et les jetons bonus ne peuvent pas être vendus.',
      },
      habits: {
        title: 'Que ça reste un plaisir',
        budget: 'Décide à l’avance combien tu acceptes de perdre, et arrête quand cette somme est partie.',
        chase: 'Ne cherche jamais à te refaire, et ne joue jamais avec de l’argent emprunté ou dont tu as besoin.',
        mood: 'Ne joue pas sous le coup de la contrariété ou de la fatigue, ni après avoir bu.',
        breaks: 'Fais des pauses, et que le jeu reste une partie de ta vie parmi beaucoup d’autres.',
      },
      limits: {
        title: 'Fixer tes propres limites',
        intro:
          'S☉Lucky n’a pas de comptes : il ne peut donc ni fixer de limites ni t’exclure. Tu peux fixer les tiennes :',
        wallet: 'Garde un portefeuille séparé qui ne contient que ce que tu acceptes de dépenser.',
        block: 'Utilise un bloqueur de sites ou le contrôle parental de ton appareil pour bloquer le site.',
        trust: 'Parles-en à une personne de confiance, et demande-lui de t’aider à respecter tes limites.',
      },
      help: {
        title: 'Obtenir de l’aide',
        intro:
          'Si jouer n’est plus un plaisir, ou si un proche s’en inquiète, ces organisations indépendantes offrent une aide gratuite et confidentielle. Nous n’avons aucun lien avec elles.',
        worldwide: 'Dans le monde entier : réunions et contacts par pays.',
        us: 'États-Unis.',
        uk: 'Royaume-Uni.',
        emergency: 'Si toi ou quelqu’un d’autre êtes en danger immédiat, appelle le numéro d’urgence local.',
      },
    },
  },

  chips: {
    n: '{n} jeton | {n} jetons',
    noPrompt: 'Payé avec tes jetons : aucune validation dans le portefeuille.',
    buyMore: 'Acheter des jetons',
    get: 'Obtenir des jetons',
    open: 'Tes jetons : {chips}. Ouvrir la caisse',
  },
  cashier: {
    kicker: 'Jetons S☉Lucky',
    title: 'Caisse',
    description: 'Achète des jetons en SOL, ou revends-les.',
    close: 'Fermer la caisse',
    theme: 'Style de la caisse',
    themes: {
      chinese: 'Chinois',
      vegas: 'Vegas',
      pirate: 'Pirate',
      bitcoin: 'Bitcoin',
    },
    yours: 'Tes jetons',
    chips: 'Jetons',
    bonus: 'Bonus',
    bonusHint: 'Se joue aux jeux de la maison',
    live: 'Ce navigateur joue tes jetons sans validation dans le portefeuille jusqu’au {date}.',
    notLive:
      'Ton prochain achat ou ta prochaine mise permet à ce navigateur de jouer tes jetons sans validation dans le portefeuille, pendant 30 jours.',
    connect: 'Connecte un portefeuille pour acheter des jetons.',
    sell: 'Revendre des jetons',
    sellAmount: 'Jetons à revendre',
    sellable: 'Tu peux en revendre {n}',
    all: 'Tout',
    sellNote:
      'Payé en SOL au haut de la fourchette de prix de Pyth, moins les 10 % de la caisse. Les jetons bonus ne peuvent pas être vendus.',
    sellFor: 'Revendre {chips}',
    chests: 'Coffres',
    price: '1 SOL = {usd} (Pyth)',
    priceIssue:
      'Le prix du SOL de Pyth est trop ancien ou trop incertain pour échanger maintenant : réessaie dans un instant.',
    closed: 'La caisse n’est pas encore ouverte.',
    off: '-{percent} %',
    rare: 'Rare',
    mix: '{chips} jetons + {bonus} bonus',
    buy: 'Acheter',
    buyChest: 'Acheter un coffre de {chips}',
    buying: 'Achat de {chips}',
    bought: 'Tu as acheté {chips}.',
    selling: 'Revente de {chips}',
    sold: 'Tu as revendu {chips} : le SOL est dans ton portefeuille.',
    notes: {
      value:
        '100 jetons valent {usd}. Les coffres sont affichés en dollars et payés en SOL au prix SOL/USD de Pyth, pris au bas de sa fourchette.',
      bonus:
        'La remise d’un coffre vient en jetons bonus. Le bonus se joue à la roulette et dans les loteries, jamais aux tables, et ne peut pas être vendu. Une cagnotte qui contient du bonus paie ses gagnants en bonus dans la même proportion.',
      first: 'Ton premier achat paie aussi ◎{rent} de loyer pour le compte qui contient tes jetons.',
    },
  },
};

export default fr;

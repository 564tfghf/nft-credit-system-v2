import { Client, GatewayIntentBits, SlashCommandBuilder, ChatInputCommandInteraction, GuildMember } from 'discord.js';
import { storage } from './storage';
import { ROLE_MAPPINGS } from '@shared/schema';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers, // Enable for role sync functionality
  ],
});

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000';

async function addCreditsCommand(interaction: ChatInputCommandInteraction) {
  if (!interaction.member || !(interaction.member as GuildMember).permissions.has('Administrator')) {
    await interaction.reply({ content: 'You need Administrator permissions to use this command.', ephemeral: true });
    return;
  }

  const targetUser = interaction.options.getUser('user', true);
  const amount = interaction.options.getInteger('amount', true);
  const description = interaction.options.getString('description') || 'Credits added by admin';

  if (amount <= 0) {
    await interaction.reply({ content: 'Amount must be positive.', ephemeral: true });
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/bot/add-credits`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        discordId: targetUser.id,
        amount,
        description,
      }),
    });

    const result = await response.json();

    if (response.ok) {
      await interaction.reply({
        content: `✅ Successfully added ${amount} credits to ${targetUser.toString()}! Total credits: ${result.credits}`,
      });
    } else {
      await interaction.reply({
        content: `❌ Failed to add credits: ${result.message}`,
        ephemeral: true,
      });
    }
  } catch (error) {
    console.error('Add credits command error:', error);
    await interaction.reply({
      content: '❌ An error occurred while adding credits.',
      ephemeral: true,
    });
  }
}

async function checkCreditsCommand(interaction: ChatInputCommandInteraction) {
  const targetUser = interaction.options.getUser('user') || interaction.user;

  try {
    // Find user in storage by Discord ID
    const user = await storage.getUserByDiscordId(targetUser.id);
    
    if (!user) {
      await interaction.reply({
        content: `❌ User ${targetUser.toString()} is not registered. They need to login to the website first.`,
        ephemeral: true,
      });
      return;
    }

    const badges = await storage.getUserBadges(user.id);
    const activeBadges = badges.filter(badge => badge.isActive);
    const maxMultiplier = activeBadges.reduce((max, badge) => Math.max(max, badge.multiplier), 100) / 100;

    let badgeText = '';
    if (activeBadges.length > 0) {
      badgeText = `\n🏆 **Badges:** ${activeBadges.map(b => b.badgeName).join(', ')}`;
      badgeText += `\n🚀 **Current Multiplier:** ${maxMultiplier}x`;
    }

    await interaction.reply({
      content: `💰 **${user.username}** has **${user.credits.toLocaleString()}** credits${badgeText}`,
    });
  } catch (error) {
    console.error('Check credits command error:', error);
    await interaction.reply({
      content: '❌ An error occurred while checking credits.',
      ephemeral: true,
    });
  }
}

async function syncRolesCommand(interaction: ChatInputCommandInteraction) {
  const targetUser = interaction.options.getUser('user') || interaction.user;
  const member = interaction.guild?.members.cache.get(targetUser.id);

  if (!member) {
    await interaction.reply({
      content: '❌ User is not a member of this server.',
      ephemeral: true,
    });
    return;
  }

  try {
    const roles = member.roles.cache.map(role => role.id);

    const response = await fetch(`${API_BASE_URL}/api/bot/update-badges`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        discordId: targetUser.id,
        roles,
      }),
    });

    const result = await response.json();

    if (response.ok) {
      const badgeNames = result.badges.map((badge: any) => badge.badgeName);
      await interaction.reply({
        content: `✅ Successfully synced roles for ${targetUser.toString()}!\n🏆 **Badges:** ${badgeNames.length > 0 ? badgeNames.join(', ') : 'None'}`,
      });
    } else {
      await interaction.reply({
        content: `❌ Failed to sync roles: ${result.message}`,
        ephemeral: true,
      });
    }
  } catch (error) {
    console.error('Sync roles command error:', error);
    await interaction.reply({
      content: '❌ An error occurred while syncing roles.',
      ephemeral: true,
    });
  }
}

async function syncAllCommand(interaction: ChatInputCommandInteraction) {
  if (!interaction.member || !(interaction.member as GuildMember).permissions.has('Administrator')) {
    await interaction.reply({ content: 'You need Administrator permissions to use this command.', ephemeral: true });
    return;
  }

  await interaction.deferReply();

  try {
    const guild = interaction.guild;
    if (!guild) {
      await interaction.editReply('❌ This command can only be used in a server.');
      return;
    }

    // Fetch all members
    await guild.members.fetch();
    const members = guild.members.cache;
    
    let syncedCount = 0;
    let errorCount = 0;

    for (const [, member] of members) {
      if (member.user.bot) continue; // Skip bots
      
      try {
        const roles = member.roles.cache.map(role => role.id);
        
        const response = await fetch(`${API_BASE_URL}/api/bot/update-badges`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            discordId: member.id,
            roles,
          }),
        });

        if (response.ok) {
          syncedCount++;
        } else {
          errorCount++;
        }
      } catch (error) {
        console.error(`Error syncing ${member.user.tag}:`, error);
        errorCount++;
      }
    }

    await interaction.editReply(
      `✅ Bulk sync completed!\n📊 **Synced:** ${syncedCount} members\n❌ **Errors:** ${errorCount} members`
    );
  } catch (error) {
    console.error('Sync all command error:', error);
    await interaction.editReply('❌ An error occurred during bulk sync.');
  }
}

async function leaderboardCommand(interaction: ChatInputCommandInteraction) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/bot/leaderboard`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const result = await response.json();

    if (response.ok && result.users) {
      let leaderboardText = '🏆 **Credit Leaderboard - Top 10**\n\n';
      
      result.users.forEach((user: any, index: number) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
        leaderboardText += `${medal} **${user.username}** - ${user.credits.toLocaleString()} credits\n`;
      });

      await interaction.reply({ content: leaderboardText });
    } else {
      await interaction.reply({
        content: '❌ Failed to fetch leaderboard.',
        ephemeral: true,
      });
    }
  } catch (error) {
    console.error('Leaderboard command error:', error);
    await interaction.reply({
      content: '❌ An error occurred while fetching leaderboard.',
      ephemeral: true,
    });
  }
}

client.once('clientReady', async () => {
  console.log(`Bot logged in as ${client.user?.tag}!`);

  // Register slash commands
  const commands = [
    new SlashCommandBuilder()
      .setName('addcredits')
      .setDescription('Add credits to a user (Admin only)')
      .addUserOption(option =>
        option
          .setName('user')
          .setDescription('The user to add credits to')
          .setRequired(true)
      )
      .addIntegerOption(option =>
        option
          .setName('amount')
          .setDescription('Amount of credits to add')
          .setRequired(true)
          .setMinValue(1)
      )
      .addStringOption(option =>
        option
          .setName('description')
          .setDescription('Reason for adding credits')
      ),

    new SlashCommandBuilder()
      .setName('checkcredits')
      .setDescription('Check credits for a user')
      .addUserOption(option =>
        option
          .setName('user')
          .setDescription('The user to check (defaults to yourself)')
      ),

    new SlashCommandBuilder()
      .setName('syncroles')
      .setDescription('Sync Discord roles to website badges')
      .addUserOption(option =>
        option
          .setName('user')
          .setDescription('The user to sync (defaults to yourself)')
      ),

    new SlashCommandBuilder()
      .setName('syncall')
      .setDescription('Sync all server members roles to website badges (Admin only)'),

    new SlashCommandBuilder()
      .setName('leaderboard')
      .setDescription('Show top 10 users by credits'),
  ];

  // Register commands globally (works in all servers)
  await client.application?.commands.set(commands);
  console.log('Slash commands registered globally!');
  
  // Also register to specific guild for faster updates during development
  const guild = client.guilds.cache.get(process.env.DISCORD_SERVER_ID!);
  if (guild) {
    await guild.commands.set(commands);
    console.log('Slash commands also registered to development server!');
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  try {
    switch (interaction.commandName) {
      case 'addcredits':
        await addCreditsCommand(interaction);
        break;
      case 'checkcredits':
        await checkCreditsCommand(interaction);
        break;
      case 'syncroles':
        await syncRolesCommand(interaction);
        break;
      case 'syncall':
        await syncAllCommand(interaction);
        break;
      case 'leaderboard':
        await leaderboardCommand(interaction);
        break;
    }
  } catch (error) {
    console.error('Command execution error:', error);
    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: '❌ An error occurred while executing the command.',
        ephemeral: true,
      });
    }
  }
});

// Auto-sync roles when member roles change
client.on('guildMemberUpdate', async (oldMember, newMember) => {
  if (oldMember.roles.cache.size !== newMember.roles.cache.size ||
      !oldMember.roles.cache.equals(newMember.roles.cache)) {
    
    try {
      const roles = newMember.roles.cache.map(role => role.id);
      
      await fetch(`${API_BASE_URL}/api/bot/update-badges`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          discordId: newMember.id,
          roles,
        }),
      });
    } catch (error) {
      console.error('Auto-sync error:', error);
    }
  }
});

// Start the bot
if (process.env.DISCORD_BOT_TOKEN) {
  client.login(process.env.DISCORD_BOT_TOKEN);
} else {
  console.error('DISCORD_BOT_TOKEN environment variable is required');
}

export default client;
